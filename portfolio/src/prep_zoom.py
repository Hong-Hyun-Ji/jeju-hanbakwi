"""배포된 웹의 구역을 크게 찍어 필요한 부분만 잘라 src/img/z-*.jpg 로 저장합니다 (발표 슬라이드에서 글씨가 읽히게).

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/prep_zoom.py

구역 전체를 1280px 폭으로 찍고, 아래 CROPS 의 (구역, x, y, 폭, 높이) 로 자릅니다. 높이 = 폭 ÷ 1.6.
"""
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

IMG = Path(__file__).resolve().parent / "img"
SITE = "https://tamra-aragil-brewery.vercel.app/"
# 이름: (구역 id, x, y, 폭)  — 높이는 폭 ÷ 1.6
CROPS = {
    "z-history": ("history", 150, 150, 1000),
    "z-pamphlet": ("liquors", 60, 250, 1160),
    "z-quiz": ("liquors", 80, 1000, 1120),
    "z-cards": ("liquors", 70, 2400, 1140),
    "z-catalog": ("liquors", 130, 1640, 1020),
    "z-story": ("story", 100, 40, 1080),
    "z-flowers": ("flowers", 100, 15, 1080),
    "z-process": ("process", 100, 60, 1080),
    "z-experience": ("experience", 70, 0, 1140),
    "z-partner": ("partner", 60, 0, 1090),
}


def brew_shots(b):
    """술 빚기 체험(/brew)을 끝까지 진행하며 발효 단계(z-brew-ferment)와 완성 화면(z-brew-done)을 찍습니다."""
    pg = b.new_page(viewport={"width": 1280, "height": 800})
    pg.goto(SITE + "brew")
    pg.wait_for_timeout(1500)
    try:
        pg.get_by_role("button", name="예").click(timeout=3000)
    except Exception:
        pass
    pg.get_by_role("button", name="술 빚기 시작 →").click()
    pg.wait_for_timeout(800)
    skip = ("다음", "처음부터", "아라에게", "꾹 눌러", "누룩 뿌리기", "휘휘")
    for _ in range(16):
        title = " ".join(pg.locator("h1,h2,h3").all_inner_texts()[:2])
        if pg.locator("input[type=range]").count():  # 발효 단계(슬라이더)
            pg.screenshot(path=IMG / "z-brew-ferment.jpg", type="jpeg", quality=90)
        if "완성됐어요" in title:
            pg.screenshot(path=IMG / "z-brew-done.jpg", type="jpeg", quality=90)
            break
        hold = pg.locator("button").filter(has_text="꾹 눌러")
        if hold.count():
            box = hold.first.bounding_box()
            pg.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            pg.mouse.down()
            pg.wait_for_timeout(4500)
            pg.mouse.up()
            pg.wait_for_timeout(500)
        text_input = pg.locator("input[type=text]")
        if text_input.count():
            text_input.first.fill("한라 오메기술")
        for label, times in (("누룩 뿌리기", 3), ("휘휘 저어 거르기", 5)):
            btn = pg.locator("button").filter(has_text=label)
            if btn.count():
                for _ in range(times):
                    btn.first.click()
                    pg.wait_for_timeout(450)
        choices = [x for x in pg.locator("button").all() if x.inner_text().strip() and not any(k in x.inner_text() for k in skip)]
        if choices:
            choices[0].click()
            pg.wait_for_timeout(300)
        nxt = pg.locator("button").filter(has_text="다음 →")
        if nxt.count():
            try:
                nxt.first.click(timeout=2500)
            except Exception:
                pass
        pg.wait_for_timeout(800)
    pg.close()


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        pg = b.new_page(viewport={"width": 1280, "height": 800})
        pg.goto(SITE)
        pg.wait_for_timeout(1200)
        try:
            pg.get_by_role("button", name="예").click(timeout=3000)
        except Exception:
            pass
        pg.wait_for_timeout(500)
        height = pg.evaluate("document.body.scrollHeight")
        for y in range(0, height, 500):  # 늦게 불러오는 그림을 모두 불러옴
            pg.evaluate(f"window.scrollTo(0,{y})")
            pg.wait_for_timeout(250)
        pg.evaluate("window.scrollTo(0,0)")
        pg.wait_for_timeout(800)
        pg.add_style_tag(content="header{position:absolute!important} [class*=fixed]{display:none!important}")
        shots = {}
        for sec in {v[0] for v in CROPS.values()}:
            shots[sec] = IMG / f"_full-{sec}.png"
            pg.query_selector(f"#{sec}").screenshot(path=shots[sec])
        brew_shots(b)
        b.close()
    for name, (sec, x, y, w) in CROPS.items():
        h = int(w / 1.6)
        Image.open(shots[sec]).convert("RGB").crop((x, y, x + w, y + h)).save(IMG / f"{name}.jpg", quality=90)
    for f in shots.values():
        f.unlink()
    print("저장:", ", ".join(CROPS))


if __name__ == "__main__":
    main()
