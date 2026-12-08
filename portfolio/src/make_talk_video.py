"""발표 영상 만들기 — PPT 슬라이드(그림) + 해설 음성(edge-tts) + 자막을 붙여 3분 안쪽 mp4 로 만듭니다.
기능과 구조 설명이 중심이고, 자막은 Noto Sans KR 굵은체로 화면 아래 별도 띠에 넣어 슬라이드를 가리지 않습니다.

쓰는 법 (저장소 맨 위 폴더에서):
    1) PowerPoint 로 슬라이드를 그림으로 뽑아 둡니다 → tmp_video/slides/s01.png … (1920x1080)
         $p.Slides.Item($i).Export("...\\s{0:D2}.png" -f $i, "PNG", 1920, 1080)   (PowerShell COM)
    2) python portfolio/src/make_talk_video.py
필요한 것: pip install edge-tts imageio-ffmpeg pillow
결과: tmp_video/tamra_talk(new1).mp4  (작업 파일은 tmp_video/talk_work/). 마음에 들면 portfolio/ 로 옮깁니다.
"""
import asyncio
import re
import subprocess
import wave
from pathlib import Path

import edge_tts
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent.parent
SLIDES = ROOT / "tmp_video" / "slides"
WORK = ROOT / "tmp_video" / "talk_work"
OUT = ROOT / "tmp_video" / "tamra_talk(new1).mp4"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

VOICE = "ko-KR-SunHiNeural"   # 소개 영상과 같은 목소리
RATE = "+10%"                   # 말 빠르기. 3분을 넘으면 올립니다.
GAP_SENTENCE, GAP_SLIDE = 0.25, 0.6   # 문장 사이 · 장 사이 쉬는 시간(초)
W, H = 1920, 1080
BAND = 175                     # 아래 자막 띠 높이
FONT_PATH = r"C:\Windows\Fonts\NotoSansKR-VF.ttf"
FONT_SIZE = 50
MAX_TEXT_WIDTH = 1640
INK, RED = (17, 17, 17), (176, 32, 42)

# 소리 내어 읽을 때만 바꾸는 말(자막에는 원래 글자 그대로 나옵니다)
SAY = {"3D": "쓰리디", "QR": "큐알", "AI": "에이아이", "Claude Code": "클로드 코드",
       # 숫자는 단위까지 묶어서 띄어 읽습니다(나이는 한자어 '십구 세', 개수는 고유어 '스무 가지').
       "19세": "십구 세", "20가지": "스무 가지", "3문제": "세 문제", "8개": "여덟 개"}

# (슬라이드 번호, [자막 문장들]) — 기능과 구조 설명이 중심
SCRIPT = [
    (1, ["안녕하세요, 홍현지입니다. 제주 술을 알리는 웹과 앱, 탐라아라길 양조장을 기능과 구조 중심으로 소개합니다."]),
    (2, ["주인공은 제주를 찾는 19세 이상 관광객입니다.",
         "기능은 네 갈래예요. 역사와 퀴즈로 알고, 도감과 챗봇으로 찾고, 3D와 술 빚기로 경험하고, 예약 문의로 이어집니다."]),
    (4, ["웹은 메뉴 8개를, 관광객이 궁금해하는 순서로 놓았습니다."]),
    (6, ["역사는 연표와 이야기로 읽고, 끝의 퀴즈 3문제로 카드를 뒤집어 정답을 맞히며 기억하게 합니다."]),
    (7, ["도감에는 실제 제주 술 20가지가 있습니다.",
         "종류 탭과 이름, 지역, 맛 검색으로 찾고, 카드마다 출처 링크가 붙어 있어요."]),
    (8, ["정확성도 신경 썼습니다. 확인한 정보만 출처와 함께 보여 주고, 직접 그린 병 그림을 쓰고, 확인 안 된 것은 확정 전이라고 표시합니다."]),
    (10, ["고소리는 3D로 돌려 보면서 증류 원리를 익힙니다. 번호를 따라가면 솥과 몸통, 귀때가 설명과 이어집니다."]),
    (11, ["이어서 일곱 단계로 직접 술을 빚습니다. 곡식, 누룩, 발효 기간을 고르면 도수가 달라지고, 학습용 대략값이라고 밝혔어요."]),
    (12, ["이름을 붙이면 나의 도감에 저장되고, 다시 찾아올 이유가 됩니다."]),
    (13, ["챗봇 아라는 도감과 양조장 정보에 있는 것만 답합니다.",
          "가격이나 예약처럼 근거가 없으면 문의로 안내하고, 처음 쓸 때는 개인정보 동의를 받습니다."]),
    (15, ["관리자는 AI에게 말로 시킵니다. AI가 제안만 하고, 사람이 확인해 체크한 것만 도감에 반영됩니다."]),
    (16, ["한국어, 영어, 중국어와 19세 확인, 움직임 줄이기도 지원합니다."]),
    (17, ["같은 기능을 앱으로도 만들었고, 웹의 글 사전을 그대로 가져와 어긋나지 않게 했습니다."]),
    (18, ["구조는 화면은 화면만, 데이터는 서버를 거치게 나눴습니다.",
          "웹과 앱은 서버 주소만 부르고, 서버가 데이터베이스와 AI를 맡습니다. 비밀 키는 서버에만 있고 화면에서는 직접 부르지 않아요.",
          "코드는 자동 검사를 통과해야 배포됩니다."]),
    (20, ["개발은 Claude Code와 했습니다. 규칙을 정하고 기능을 하나씩 요청하고, 테스트와 직접 실행으로 확인했어요.",
          "AI는 그럴듯하게 틀리니까, 확인은 제 몫이었습니다."]),
    (22, ["사진 사용 허락 같은 회사 확인이 남아 있고, 공식 안내는 아닙니다. 화면의 QR로 직접 둘러봐 주세요. 감사합니다."]),
]


def spoken(text: str) -> str:
    """숫자 · 영어를 소리 나는 대로 바꿉니다(긴 말부터 바꿔 '19' 가 '1' '9' 로 쪼개지지 않게)."""
    for key in sorted(SAY, key=len, reverse=True):
        text = re.sub(rf"(?<![0-9A-Za-z]){re.escape(key)}(?![0-9A-Za-z])", SAY[key], text)
    return text


def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]


async def synth(text: str, path: Path):
    await edge_tts.Communicate(spoken(text), VOICE, rate=RATE).save(str(path))


def to_wav(src: Path, dst: Path):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", "24000", "-sample_fmt", "s16", str(dst)], check=True)


def wav_seconds(path: Path) -> float:
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


def make_font():
    font = ImageFont.truetype(FONT_PATH, FONT_SIZE)
    font.set_variation_by_name("Bold")
    return font


def wrap(text: str, font) -> list[str]:
    """글자 폭 기준으로 줄을 나눕니다(낱말 단위)."""
    lines, cur = [], ""
    for word in text.split(" "):
        trial = f"{cur} {word}".strip()
        if font.getlength(trial) <= MAX_TEXT_WIDTH or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    if len(lines) == 2:  # 두 줄이면 한 단어만 덜렁 내려가지 않게, 길이가 비슷해지는 곳에서 나눕니다.
        words = " ".join(lines).split(" ")
        best = min(range(1, len(words)), key=lambda i: max(font.getlength(" ".join(words[:i])), font.getlength(" ".join(words[i:]))))
        lines = [" ".join(words[:best]), " ".join(words[best:])]
    return lines


def screens(sentence: str, font) -> list[list[str]]:
    """한 문장을 자막 화면(한 화면 최대 2줄)들로 나눕니다."""
    lines = wrap(sentence, font)
    return [lines[i:i + 2] for i in range(0, len(lines), 2)]


def compose(slide_no: int, lines: list[str], font, cache: dict) -> Path:
    key = (slide_no, tuple(lines))
    if key in cache:
        return cache[key]
    canvas = Image.new("RGB", (W, H), INK)
    slide = Image.open(SLIDES / f"s{slide_no:02d}.png").convert("RGB")
    sh = H - BAND
    sw = round(slide.width * sh / slide.height)
    canvas.paste(slide.resize((sw, sh), Image.LANCZOS), ((W - sw) // 2, 0))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([0, H - BAND, W, H - BAND + 4], fill=RED)  # 슬라이드와 자막 띠를 가르는 가는 선
    line_h = FONT_SIZE + 14
    top = H - BAND + (BAND - line_h * len(lines)) // 2 + 2
    for i, text in enumerate(lines):
        x = (W - font.getlength(text)) / 2
        draw.text((x, top + i * line_h), text, font=font, fill=(255, 255, 255))
    path = WORK / f"frame_{len(cache):03d}.png"
    canvas.save(path)
    cache[key] = path
    return path


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    font = make_font()
    cache: dict = {}
    frames: list[tuple[Path, float]] = []   # (그림, 보여 줄 초)
    pcm = bytearray()
    rate = 24000
    silence = lambda sec: bytes(int(rate * sec) * 2)

    n = 0
    for slide_no, paragraphs in SCRIPT:
        for para in paragraphs:
            for sentence in split_sentences(para):
                n += 1
                mp3, wav = WORK / f"a{n:03d}.mp3", WORK / f"a{n:03d}.wav"
                asyncio.run(synth(sentence, mp3))
                to_wav(mp3, wav)
                with wave.open(str(wav)) as w:
                    pcm += w.readframes(w.getnframes())
                dur = wav_seconds(wav)
                pcm += silence(GAP_SENTENCE)
                parts = screens(sentence, font)
                weights = [sum(len(l) for l in p) for p in parts]
                for p, wt in zip(parts, weights):
                    frames.append((compose(slide_no, p, font, cache), (dur + GAP_SENTENCE) * wt / sum(weights)))
        pcm += silence(GAP_SLIDE)
        last, secs = frames[-1]
        frames[-1] = (last, secs + GAP_SLIDE)

    audio = WORK / "talk.wav"
    with wave.open(str(audio), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(bytes(pcm))
    total = len(pcm) / 2 / rate
    print(f"해설 길이 {total:.1f}초 ({int(total // 60)}분 {total % 60:.0f}초) | 자막 화면 {len(frames)}개")

    listing = WORK / "frames.txt"
    with open(listing, "w", encoding="utf-8") as f:
        for path, secs in frames:
            f.write(f"file '{path.as_posix()}'\nduration {secs:.3f}\n")
        f.write(f"file '{frames[-1][0].as_posix()}'\n")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing), "-i", str(audio),
                    "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "24",
                    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(OUT)], check=True)
    print("저장:", OUT)


if __name__ == "__main__":
    main()
