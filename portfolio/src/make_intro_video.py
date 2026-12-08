"""소개 영상 만들기 — 배포된 웹을 실제 브라우저로 조작하며 녹화하고, 무료 음성 합성(edge-tts)으로 해설을 붙입니다.
(강사님 tools/make_video.py 의 방식을 따릅니다.)

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/make_intro_video.py                       # 배포 주소로
    python portfolio/src/make_intro_video.py http://localhost:3001

필요한 것: pip install playwright edge-tts imageio-ffmpeg, 크롬(설치되어 있어야 함)
앱 장면(app1~3)은 Flutter 앱을 웹으로 빌드해 휴대폰 틀 안에서 녹화합니다. 미리 만들어 두세요:
    app  : flutter build web --release --base-href /app/ --dart-define=API_URL=http://localhost:8010  (app/ 에서)
           결과 폴더를 tmp_video/app_site/app 로 복사하고 index.html(휴대폰 틀)과 함께 python -m http.server 3012
관리자 장면(admin)은 배포 서버의 도감을 바꾸지 않도록 **내 컴퓨터의 서버**에서 녹화합니다. 미리 켜 두세요:
    api  : ADMIN_TOKEN=local-e2e-token 으로 uvicorn 8010 (로컬 DB, GEMINI_API_KEY 는 api/.env)
    web  : NEXT_PUBLIC_API_URL=http://localhost:8010 으로 빌드한 웹을 3011 에서 (npx next start -p 3011)
주소 · 비밀번호는 환경변수 VIDEO_ADMIN_WEB · VIDEO_ADMIN_API · VIDEO_ADMIN_PW 로 바꿀 수 있습니다.
(비밀번호는 로컬 시험용 임시 값이며 배포 서버의 값이 아닙니다. 녹화가 끝나면 만든 시연용 술은 지웁니다.)
결과: tmp_video/tamra_intro(new4).mp4  (작업 파일은 tmp_video/work/). 마음에 들면 portfolio/ 로 옮깁니다.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import edge_tts
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

WEB = (sys.argv[1] if len(sys.argv) > 1 else "https://tamra-aragil-brewery.vercel.app").rstrip("/")
ROOT = Path(__file__).resolve().parent.parent.parent
WORK = ROOT / "tmp_video" / "work"
OUT = ROOT / "tmp_video" / "tamra_intro(new4).mp4"
APP_WRAP = os.environ.get("VIDEO_APP_WRAP", "http://localhost:3012/")  # 휴대폰 틀 안에 Flutter 웹 앱을 넣은 쪽(tmp_video/app_site)
VOICE = "ko-KR-SunHiNeural"
W, H = 1280, 720
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ADMIN_WEB = os.environ.get("VIDEO_ADMIN_WEB", "http://localhost:3011").rstrip("/")
ADMIN_API = os.environ.get("VIDEO_ADMIN_API", "http://localhost:8010").rstrip("/")
ADMIN_PW = os.environ.get("VIDEO_ADMIN_PW", "local-e2e-token")
DEMO_NAME = "시연용 샘플 술"
DEMO_ASK = f"이름 '{DEMO_NAME}', 양조장 '시연 양조장', 탁주, 도수 6도, 750ml, 원료는 쌀과 누룩, 지역은 제주시. 샘플 데이터로 추가해 줘."

# 장면: (이름, 해설). 설명서처럼 읽지 않고 "왜 만들었는지 → 해 보니 이렇다" 순서로 말합니다.
SCENES = [
    ("gate", "제주 전통주를 누구나 쉽게 만나게 하려고 만든 탐라아라길 양조장의 웹과 앱입니다. 술 이야기라서, 먼저 열아홉 살 이상인지 묻습니다."),
    ("browse", "첫 화면에서 제주 술의 역사를 연표로 보고, 실제 제주 전통주 스무 종을 모은 도감을 둘러볼 수 있어요."),
    ("search", "도감에서는 이름이나 지역, 맛으로 술을 찾을 수 있어요. 영어 이름으로 찾아도 나옵니다."),
    ("lang", "영어와 중국어로 바꾸면 술 이름과 맛 설명까지 번역됩니다. 여행 온 외국인도 읽을 수 있어요."),
    ("brew1", "읽기만 하면 심심하니까, 직접 빚어 보는 체험도 넣었어요. 곡식을 고르고, 버튼을 꾹 눌러 불을 올리면 곡식이 익습니다."),
    ("brew2", "누룩을 넣고 발효 날짜를 정하면 도수가 달라지고, 고소리로 내리면 처음 방울일수록 독하다는 걸 숫자로 확인합니다."),
    ("brew3", "이름을 붙이면 비슷한 실제 제주 술까지 알려 주고, 나의 도감에 담아 둡니다."),
    ("consent", "궁금한 건 항아리 캐릭터 아라에게 물어보세요. 질문이 외부 인공지능으로 전달되기 때문에, 처음에는 개인정보 동의를 먼저 받습니다."),
    ("chat", "동의하면 제주어 인사 혼저 옵서예로 맞이하고, 도감을 근거로 바로 답합니다. 근거 없는 건 지어내지 않고 문의로 안내해요."),
    ("admin", "운영자는 관리자 화면에서 사람이 일일이 고치지 않고, 인공지능에게 말로 시킵니다. 인공지능은 제안만 하고, 사람이 확인해 체크한 것만 도감에 반영돼요."),
    ("app1", "같은 기능을 휴대폰 앱으로도 만들었습니다. 웹과 같은 서버와 글 사전을 쓰기 때문에, 역사 연표가 그대로 나옵니다."),
    ("app2", "도감은 종류 탭으로 나눠 보고, 고소리 증류 원리도 앱에서 볼 수 있어요."),
    ("app3", "챗봇 아라도 앱에 있습니다. 처음에는 개인정보 동의를 받고, 같은 서버에서 도감을 근거로 답합니다."),
    ("outro", "웹과 앱은 같은 서버를 쓰고, 코드는 깃허브에 공개했습니다. 제주 술, 이제 한 번 빚어 보세요."),
]

CAPTION_JS = """
(() => {
  if (window.top !== window) return;  // 휴대폰 틀 안의 앱(iframe)에는 자막을 붙이지 않음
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
    if (location.port === '3012') {  // 앱 장면: 왼쪽 아래에 두어 휴대폰을 가리지 않게
      el.style.left = '90px'; el.style.right = 'auto'; el.style.top = 'auto'; el.style.bottom = '120px';
      el.style.transform = 'none'; el.style.maxWidth = '520px'; el.style.textAlign = 'left';
    }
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
            caption(dict(SCENES)[name], top=name.startswith("brew") or name in ("lang", "consent", "chat", "search", "admin"))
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
        go("/", 3000)
        end = begin("gate")
        page.wait_for_timeout(1200)
        hold(end - 1.5)
        page.get_by_role("button", name="예").click()
        page.wait_for_timeout(800)
        hold(end)

        # 2. 첫 화면 → 역사 → 도감
        end = begin("browse")
        page.mouse.move(640, 380, steps=15); page.mouse.move(900, 300, steps=15)
        page.wait_for_timeout(1200)
        go("/#history", 1800)
        caption(dict(SCENES)["browse"])
        scroll(500, steps=16, pause=90)
        go("/#liquor-list", 2000)
        caption(dict(SCENES)["browse"])
        scroll(500, steps=16, pause=90); hold(end)

        # 2-2. 검색 — 한글로 찾고, 영어 이름으로도 찾아 봅니다
        go("/#liquor-list", 2200)
        box = page.locator("input[type=search]")
        box.scroll_into_view_if_needed(); page.wait_for_timeout(500)
        end = begin("search")
        box.click(); page.keyboard.type("오메기", delay=180)
        page.wait_for_timeout(1800); page.mouse.wheel(0, 380); page.wait_for_timeout(2000)
        box.scroll_into_view_if_needed(); box.fill(""); page.keyboard.type("omegi", delay=150)
        page.wait_for_timeout(1800); page.mouse.wheel(0, 380); hold(end)

        # 3. 영어 · 중국어
        go("/en#liquor-list", 2500); page.mouse.wheel(0, 260)
        end = begin("lang")
        page.wait_for_timeout(2000); scroll(300, steps=12, pause=90)
        go("/zh#liquor-list", 2500); page.mouse.wheel(0, 260)
        caption(dict(SCENES)["lang"], top=True)
        page.wait_for_timeout(1500); scroll(300, steps=12, pause=90); hold(end)

        # 4. 술 빚기 — 곡식 · 찌기
        go("/brew", 2500)
        end = begin("brew1")
        page.get_by_role("button", name=re.compile("술 빚기 시작")).click(); page.wait_for_timeout(1000)
        click_text("차조 (오메기떡)", 1000); next_step(900)
        press_hold("꾹 눌러서 삶기", "잘 익었어요", 20000); page.wait_for_timeout(600)
        hold(end); next_step(900)

        # 5. 누룩 · 발효 · 고소리
        end = begin("brew2")
        for _ in range(3):
            page.get_by_role("button", name=re.compile("누룩 뿌리기")).click(); page.wait_for_timeout(500)
        next_step(1000)
        for d in (3, 12):
            page.locator("#brew-days").fill(str(d)); page.wait_for_timeout(900)
        click_text("알맞게", 800); next_step(900)
        click_text("고소리로 내리기", 1000)
        box = page.get_by_role("button", name=re.compile("꾹 눌러 불 지피기")).bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=10)
        page.mouse.down(); page.wait_for_timeout(3500); page.mouse.up()
        page.get_by_role("button", name="그만 받기").click(); page.wait_for_timeout(1000)
        hold(end); next_step(900)
        click_text("옹기", 800); next_step(1200)

        # 6. 이름 · 담기 → 나의 도감
        end = begin("brew3")
        page.locator("#brew-name").click()
        page.keyboard.type("한라 오메기 소리", delay=100)
        page.wait_for_timeout(800)
        page.get_by_role("button", name=re.compile(r"^\+")).click()
        page.wait_for_timeout(1000)
        go("/my", 2000)
        caption(dict(SCENES)["brew3"], top=True)
        hold(end)

        # 7. 개인정보 동의
        go("/", 2500)
        end = begin("consent")
        page.get_by_role("button", name="아라에게 물어보기").click(); page.wait_for_timeout(2000)
        page.locator(".overflow-y-auto").last.evaluate("e => e.scrollBy({top: 400, behavior: 'smooth'})")
        page.wait_for_timeout(1800)
        page.get_by_role("checkbox").check(); page.wait_for_timeout(800)
        hold(end)
        page.get_by_role("button", name="동의하고 시작하기").click(); page.wait_for_timeout(800)

        # 8. 챗봇 아라 — 진짜 서버 답을 기다립니다
        end = begin("chat")
        page.get_by_role("textbox").last.click()
        page.keyboard.type("고소리술이 뭐예요? 달콤한 술도 추천해 주세요", delay=70)
        page.wait_for_timeout(400)
        page.keyboard.press("Enter")
        page.wait_for_selector("[role=log] p:has-text('아라가 생각')", state="detached", timeout=40000)
        page.wait_for_timeout(1200)
        for _ in range(2):  # 서버가 잠깐 실패하면 다시 시도(오류 화면이 영상에 남지 않게)
            if not page.get_by_text("답을 가져오지 못했어요").count():
                break
            page.get_by_role("button", name="다시 시도").click()
            page.wait_for_selector("[role=log] p:has-text('아라가 생각')", state="detached", timeout=40000)
            page.wait_for_timeout(1200)
        if page.get_by_text("답을 가져오지 못했어요").count():
            raise RuntimeError("챗봇이 답하지 못했습니다. 서버를 확인한 뒤 다시 녹화하세요.")
        hold(end)

        # 8-2. 관리자 — 내 컴퓨터의 서버에서(배포 도감을 건드리지 않음), AI 에게 말로 시키고 사람이 체크해 반영
        caption("")
        page.goto(ADMIN_WEB + "/admin"); page.wait_for_timeout(1500)
        end = begin("admin")
        page.locator("input[type=password]").click(); page.keyboard.type(ADMIN_PW, delay=60)
        page.get_by_role("button", name="들어가기").click()
        page.wait_for_selector("text=AI 에게 시키기", timeout=15000); page.wait_for_timeout(1000)
        page.get_by_label("AI 에게 시킬 말").click(); page.keyboard.type(DEMO_ASK, delay=45)
        page.wait_for_timeout(500)
        page.get_by_role("button", name="보내기").click()
        page.wait_for_selector("text=/AI 의 제안/", timeout=60000); page.wait_for_timeout(1500)
        page.locator("section[aria-label='AI 에게 시키기']").evaluate("e => e.scrollIntoView({block: 'start'})")
        page.wait_for_timeout(2500)
        page.get_by_role("button", name=re.compile("도감에 반영")).click()
        page.wait_for_selector("text=반영 결과", timeout=30000); page.wait_for_timeout(1500)
        hold(end)

        # 8-3. 앱 — Flutter 웹 앱을 휴대폰 틀 안에서(웹과 같은 서버, 접근성 모드를 켜서 이름으로 누름)
        def rx(label):  # Flutter 접근성 글자 사이에 보이지 않는 U+2060 이 끼어 있어 무시하고 찾음
            return re.compile(r"⁠?".join(r"[\s ]" if c == " " else re.escape(c) for c in label))

        caption("")
        page.goto(APP_WRAP, wait_until="domcontentloaded")
        end = begin("app1")
        app = page.frame_locator("#app")
        page.wait_for_selector("#app", timeout=15000)
        app.locator("flt-semantics-placeholder").wait_for(state="attached", timeout=30000)
        app.locator("flt-semantics-placeholder").evaluate("e => e.click()"); page.wait_for_timeout(1200)
        app.get_by_role("button", name="예").click(); page.wait_for_timeout(2500)
        page.mouse.move(858, 380)
        for _ in range(10):
            page.mouse.wheel(0, 70); page.wait_for_timeout(120)
        app.get_by_role("button", name=rx("구역 이동 역사")).click(); page.wait_for_timeout(1500)
        for _ in range(12):
            page.mouse.wheel(0, 60); page.wait_for_timeout(120)
        hold(end)

        end = begin("app2")
        app.get_by_role("button", name=rx("구역 이동 도감")).click(); page.wait_for_timeout(2200)
        app.get_by_role("button", name=re.compile(r"^" + r"⁠?".join("증류주") + r"$")).first.click(); page.wait_for_timeout(2000)
        for _ in range(8):
            page.mouse.wheel(0, 50); page.wait_for_timeout(130)
        app.get_by_role("button", name=rx("구역 이동 빚는 법")).click(); page.wait_for_timeout(1800)
        for _ in range(8):
            page.mouse.wheel(0, 50); page.wait_for_timeout(130)
        hold(end)

        end = begin("app3")
        app.get_by_role("button", name=rx("아라에게 물어보기")).click(); page.wait_for_timeout(2000)
        app.get_by_role("checkbox").first.click(); page.wait_for_timeout(900)
        app.get_by_role("button", name=rx("동의하고 시작하기")).click(); page.wait_for_timeout(1800)
        app.get_by_role("textbox").first.click(); page.keyboard.type("고소리술이 뭐예요?", delay=80)
        page.wait_for_timeout(400); page.keyboard.press("Enter")
        page.wait_for_timeout(9000)
        if app.get_by_text(rx("답을 가져오지 못했어요")).count():
            raise RuntimeError("앱 챗봇이 답하지 못했습니다. 로컬 서버(8010)를 확인하세요.")
        hold(end)

        # 9. 마무리
        go("/", 2500)
        end = begin("outro")
        page.wait_for_timeout(1000); scroll(400, steps=20, pause=90); hold(end + 0.5)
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


def cleanup_admin_demo():
    """관리자 장면에서 만든 시연용 술을 내 컴퓨터의 DB 에서 지웁니다."""
    headers = {"Authorization": f"Bearer {ADMIN_PW}"}
    url = f"{ADMIN_API}/liquors?q={urllib.parse.quote(DEMO_NAME)}&size=50"
    for item in json.load(urllib.request.urlopen(url))["items"]:
        if item["name"] == DEMO_NAME:
            urllib.request.urlopen(urllib.request.Request(f"{ADMIN_API}/admin/liquors/{item['id']}", method="DELETE", headers=headers))
            print("시연용 술 지움:", item["id"])


def main():
    if WORK.exists():
        shutil.rmtree(WORK)
    WORK.mkdir(parents=True)
    lengths = asyncio.run(speak())
    print("해설 길이(초):", {k: round(v, 1) for k, v in lengths.items()}, "합계", round(sum(lengths.values())))
    raw, marks = record(lengths)
    json.dump({"web": WEB, "voice": VOICE, "marks": marks}, open(WORK / "marks.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    cleanup_admin_demo()
    mux(raw, marks)
    print("만든 파일:", OUT, f"{OUT.stat().st_size / 1e6:.1f}MB")


if __name__ == "__main__":
    main()
