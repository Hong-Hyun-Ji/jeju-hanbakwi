"""소개 영상 만들기 — 배포된 웹을 실제 브라우저로 조작하며 녹화하고, 무료 음성 합성(edge-tts)으로 해설을 붙입니다.
(강사님 tools/make_video.py 의 방식을 따릅니다.)

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/make_intro_video.py                       # 배포 주소로
    python portfolio/src/make_intro_video.py http://localhost:3001

필요한 것: pip install playwright edge-tts imageio-ffmpeg, 크롬(설치되어 있어야 함)
결과: tmp_video/tamra_intro(new1).mp4  (작업 파일은 tmp_video/work/). 마음에 들면 portfolio/ 로 옮깁니다.
"""
import asyncio
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

import edge_tts
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

WEB = (sys.argv[1] if len(sys.argv) > 1 else "https://tamra-aragil-brewery.vercel.app").rstrip("/")
ROOT = Path(__file__).resolve().parent.parent.parent
WORK = ROOT / "tmp_video" / "work"
OUT = ROOT / "tmp_video" / "tamra_intro(new1).mp4"
VOICE = "ko-KR-SunHiNeural"
W, H = 1280, 720
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

# 장면: (이름, 해설). 설명서처럼 읽지 않고 "왜 만들었는지 → 해 보니 이렇다" 순서로 말합니다.
SCENES = [
    ("gate", "제주에 오래된 술이 있다는 거, 알고 계셨나요? 탐라아라길 양조장은 낯설고 어려운 제주 전통주를 누구나 쉽게 만나게 하려고 만든 웹과 앱입니다. 술 이야기라서, 먼저 열아홉 살 이상인지 물어봅니다."),
    ("home", "첫 화면입니다. 산수화 같은 그림 위에서, 고소리술을 내리는 옛 도구 고소리가 마우스를 따라다닙니다."),
    ("history", "제주 술은 쌀이 귀한 섬에서 차조로 빚던 오메기술에서 시작합니다. 역사는 긴 글 대신 연표로 보여 줍니다."),
    ("catalog", "도감에는 실제로 제주에서 빚는 전통주 스무 종을 모았습니다. 막걸리부터 증류주, 과실주까지 종류로 골라 볼 수 있고, 병 그림도 하나하나 그렸습니다."),
    ("english", "여행 온 외국인도 읽을 수 있어야 하니까, 영어와 중국어로 바꿔 보세요. 화면 글만 바뀌는 게 아니라 술 이름과 맛 설명까지 번역됩니다."),
    ("chinese", "중국어로도 똑같이 바뀝니다. 번역된 이름 아래에는 원래 한국어 이름을 함께 두어서, 가게에서 찾을 때 헷갈리지 않게 했습니다."),
    ("brew1", "읽기만 하면 심심하죠. 그래서 직접 빚어 보는 체험을 넣었습니다. 곡식은 제주의 옛 방식대로 차조를 골라 보겠습니다. 버튼을 꾹 누르고 있으면 불이 올라가고, 곡식이 익습니다."),
    ("brew2", "누룩을 세 번 뿌리면 술독이 보글보글 살아납니다. 발효 날짜를 늘리면 도수가 올라가고, 너무 오래 두면 시큼해집니다."),
    ("brew3", "마지막은 고소리로 내리기입니다. 처음 떨어지는 방울일수록 독하고 갈수록 순해지는 걸, 숫자로 직접 확인할 수 있어요."),
    ("brew4", "내가 빚은 술에 이름을 붙이면 도수와 종류, 그리고 비슷한 실제 제주 술까지 알려 줍니다. 이 술을 나의 도감에 담아 볼게요."),
    ("mine", "담아 둔 술은 나의 도감에 모입니다. 체험이 끝나도 남아서, 다음에 와서 또 빚고 싶어집니다."),
    ("consent", "궁금한 게 생기면 헤드셋을 쓴 항아리, 아라에게 물어보세요. 다만 질문은 외부 인공지능으로 전달되기 때문에, 처음 열면 무엇을 받고 어디에 쓰는지 먼저 알리고 동의를 받습니다. 동의하지 않아도 다른 기능은 그대로 쓸 수 있어요."),
    ("chat", "동의하고 나면 제주 술도, 양조장도, 도감에 있는 내용을 바탕으로 바로 대답해 줍니다. 근거 없는 건 지어내지 않고 문의로 안내해요."),
    ("outro", "웹과 앱은 같은 서버를 함께 쓰고, 코드는 모두 깃허브에 공개되어 있습니다. 제주 술, 이제 한 번 빚어 보고 마셔 보세요."),
]

CAPTION_JS = """
(() => {
  const show = () => {
    let text = ''; try { text = sessionStorage.getItem('cap') || ''; } catch (e) { return; }
    let el = document.getElementById('__cap');
    if (!el) {
      el = document.createElement('div');
      el.id = '__cap';
      el.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483647;' +
        'max-width:1100px;padding:10px 20px;border-radius:12px;background:rgba(20,20,20,.82);color:#fff;' +
        'font:500 20px/1.45 "Malgun Gothic",sans-serif;text-align:center;pointer-events:none;word-break:keep-all';
      (document.body || document.documentElement).appendChild(el);
    }
    let top = false; try { top = sessionStorage.getItem('captop') === '1'; } catch (e) {}
    el.style.top = top ? '64px' : 'auto'; el.style.bottom = top ? 'auto' : '22px';
    el.textContent = text;
    el.style.display = text ? 'block' : 'none';
  };
  window.__showCap = show;
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
"""


def duration(path):
    """mp3 길이(초). ffprobe 가 없어서 ffmpeg 의 안내 글에서 읽습니다."""
    err = subprocess.run([FFMPEG, "-i", str(path)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


async def speak():
    lengths = {}
    for name, text in SCENES:
        path = WORK / f"{name}.mp3"
        await edge_tts.Communicate(text, VOICE, rate="+4%").save(str(path))
        lengths[name] = duration(path)
    return lengths


def record(lengths):
    marks = []  # (이름, 영상 시작부터의 초)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        ctx = browser.new_context(viewport={"width": W, "height": H}, record_video_dir=str(WORK),
                                  record_video_size={"width": W, "height": H}, locale="ko-KR")
        ctx.add_init_script(CAPTION_JS)
        page = ctx.new_page()
        t0 = time.time()

        def caption(text, top=False):
            # top=True: 술 빚기 화면은 아래쪽에 버튼이 있어서 자막을 위로 올립니다.
            page.evaluate("([t, top]) => { try { sessionStorage.setItem('cap', t); sessionStorage.setItem('captop', top ? '1' : '0'); window.__showCap && window.__showCap(); } catch (e) {} }", [text, top])

        def begin(name):
            caption(dict(SCENES)[name], top=name.startswith("brew") or name in ("english", "chinese", "consent", "chat"))
            marks.append((name, time.time() - t0))
            return time.time() + lengths[name] + 0.7

        def hold(until):
            page.wait_for_timeout(max(0, int((until - time.time()) * 1000)))

        def scroll(total, steps=24, pause=90):
            for _ in range(steps):
                page.mouse.wheel(0, total / steps)
                page.wait_for_timeout(pause)

        def go(path, settle):
            caption("")
            page.goto(WEB + path)
            page.wait_for_timeout(settle)

        def press_hold(label, until_text, timeout=15000):
            """버튼을 꾹 누른 채 until_text 가 나타날 때까지 기다립니다."""
            box = page.get_by_role("button", name=re.compile(label)).bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=10)
            page.mouse.down()
            page.wait_for_selector(f"text={until_text}", timeout=timeout)
            page.mouse.up()

        def click_text(text, pause=900):
            page.get_by_text(text, exact=False).first.click()
            page.wait_for_timeout(pause)

        def next_step(pause=900):
            page.get_by_role("button", name=re.compile("^다음")).click()
            page.wait_for_timeout(pause)

        # 1. 나이 확인
        go("/", 3500)
        end = begin("gate")
        page.wait_for_timeout(1500)
        hold(end - 2.0)
        page.get_by_role("button", name="예").click()
        page.wait_for_timeout(1200)
        hold(end)

        # 2. 첫 화면
        end = begin("home")
        page.mouse.move(640, 380, steps=20); page.wait_for_timeout(600)
        page.mouse.move(900, 300, steps=25)
        scroll(500); hold(end)

        # 3. 역사
        go("/#history", 3000)
        end = begin("history")
        page.wait_for_timeout(1500); scroll(700, steps=30, pause=110); hold(end)

        # 4. 도감
        go("/#liquor-list", 3000)
        end = begin("catalog")
        page.wait_for_timeout(1200); scroll(900, steps=36, pause=110); hold(end)

        # 5. 영어
        go("/en#liquor-list", 3500); page.mouse.wheel(0, 260); page.wait_for_timeout(500)
        end = begin("english")
        page.wait_for_timeout(1500); scroll(500, steps=24, pause=110); hold(end)

        # 6. 중국어
        go("/zh#liquor-list", 3500); page.mouse.wheel(0, 260); page.wait_for_timeout(500)
        end = begin("chinese")
        page.wait_for_timeout(1500); scroll(500, steps=24, pause=110); hold(end)

        # 7. 술 빚기 — 곡식 · 찌기
        go("/brew", 3000)
        end = begin("brew1")
        page.get_by_role("button", name=re.compile("술 빚기 시작")).click(); page.wait_for_timeout(1500)
        click_text("차조 (오메기떡)", 1800); next_step(1500)
        press_hold("꾹 눌러서 삶기", "잘 익었어요", 20000); page.wait_for_timeout(1200)
        hold(end); next_step(1200)

        # 8. 누룩 · 발효
        end = begin("brew2")
        for _ in range(3):
            page.get_by_role("button", name=re.compile("누룩 뿌리기")).click(); page.wait_for_timeout(900)
        page.wait_for_timeout(800); next_step(1500)
        for d in (3, 7, 12):
            page.locator("#brew-days").fill(str(d)); page.wait_for_timeout(1300)
        click_text("알맞게", 1500)
        hold(end); next_step(1200)

        # 9. 고소리로 내리기
        end = begin("brew3")
        click_text("고소리로 내리기", 1500)
        box = page.get_by_role("button", name=re.compile("꾹 눌러 불 지피기")).bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=10)
        page.mouse.down(); page.wait_for_timeout(5500); page.mouse.up()
        page.get_by_role("button", name="그만 받기").click(); page.wait_for_timeout(1500)
        hold(end); next_step(1200)
        click_text("옹기", 1200); next_step(1800)

        # 10. 완성 · 이름 · 담기
        end = begin("brew4")
        page.locator("#brew-name").click()
        page.keyboard.type("한라 오메기 소리", delay=140)
        page.wait_for_timeout(1500)
        page.get_by_role("button", name=re.compile(r"^\+")).click()
        page.wait_for_timeout(1500)
        hold(end)

        # 11. 나의 도감
        go("/my", 3000)
        end = begin("mine")
        page.wait_for_timeout(1200); scroll(400, steps=20, pause=110); hold(end)

        # 12. 개인정보 동의
        go("/", 3000)
        end = begin("consent")
        page.wait_for_timeout(1200)
        page.get_by_role("button", name="아라에게 물어보기").click(); page.wait_for_timeout(2500)
        page.locator("[role=dialog] .overflow-y-auto, .overflow-y-auto").last.evaluate("e => e.scrollBy({top: 400, behavior: 'smooth'})")
        page.wait_for_timeout(2500)
        page.get_by_role("checkbox").check(); page.wait_for_timeout(1200)
        hold(end)
        page.get_by_role("button", name="동의하고 시작하기").click(); page.wait_for_timeout(1200)

        # 13. 챗봇 아라 — 진짜 서버 답을 기다립니다
        end = begin("chat")
        page.get_by_role("textbox").last.click()
        page.keyboard.type("고소리술이 뭐예요? 달콤한 술도 추천해 주세요", delay=110)
        page.wait_for_timeout(700)
        page.keyboard.press("Enter")
        page.wait_for_selector("[role=log] p:has-text('아라가 생각')", state="detached", timeout=40000)
        page.wait_for_timeout(1500)
        hold(end)

        # 14. 마무리
        go("/", 3000)
        end = begin("outro")
        page.wait_for_timeout(1500); scroll(600, steps=30, pause=110); hold(end + 1.0)
        caption("")
        page.wait_for_timeout(600)

        video = page.video
        ctx.close()
        raw = Path(video.path())
        browser.close()
    return raw, marks


def mux(raw, marks):
    cmd = [FFMPEG, "-y", "-v", "error", "-i", str(raw)]
    parts = []
    for i, (name, at) in enumerate(marks, start=1):
        cmd += ["-i", str(WORK / f"{name}.mp3")]
        ms = int(at * 1000)
        parts.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    mix = "".join(f"[a{i}]" for i in range(1, len(marks) + 1))
    graph = ";".join(parts) + f";{mix}amix=inputs={len(marks)}:normalize=0[aout]"
    cmd += ["-filter_complex", graph, "-map", "0:v", "-map", "[aout]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "medium", "-r", "25",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(OUT)]
    subprocess.run(cmd, check=True)


def main():
    if WORK.exists():
        shutil.rmtree(WORK)
    WORK.mkdir(parents=True)
    lengths = asyncio.run(speak())
    print("해설 길이(초):", {k: round(v, 1) for k, v in lengths.items()}, "합계", round(sum(lengths.values())))
    raw, marks = record(lengths)
    json.dump({"web": WEB, "voice": VOICE, "marks": marks}, open(WORK / "marks.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    mux(raw, marks)
    print("만든 파일:", OUT, f"{OUT.stat().st_size / 1e6:.1f}MB")


if __name__ == "__main__":
    main()
