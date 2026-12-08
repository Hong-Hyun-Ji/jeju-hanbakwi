"""발표용 PPT 를 처음부터 한 틀로 만듭니다 → portfolio/tamra_portfolio(new4).pptx, 대본 tamra_script(new4).md

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/build_deck.py

규칙(모든 장이 같게):
- 내용 장은 흰 바탕, 어두운 바탕은 표지와 마지막 장만. 포인트 색은 빨강 하나.
- 제목은 항상 왼쪽 위 같은 자리 · 같은 크기, 본문 글씨는 15pt 이상.
- 웹 메뉴 장은 [화면 | 설명 3가지 | 한 줄 정리] 틀을 씁니다. 화면은 src/img 의 캡처.
발표 대본(3분)은 장마다 발표자 노트에 들어가고, 같은 내용이 마크다운 파일로도 저장됩니다.
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "src" / "img"
OUT = ROOT / "tamra_portfolio(new4).pptx"
MD = ROOT / "tamra_script(new4).md"

RED, INK, PAPER = RGBColor(0xB0, 0x24, 0x2C), RGBColor(0x11, 0x11, 0x11), RGBColor(0xF4, 0xF2, 0xEC)
MUTED, LINE, WHITE, GOLD = RGBColor(0x5F, 0x5F, 0x5F), RGBColor(0xD9, 0xD5, 0xCB), RGBColor(0xFF, 0xFF, 0xFF), RGBColor(0xC9, 0xA4, 0x5C)
FONT = "맑은 고딕"
SITE = "tamra-aragil-brewery.vercel.app"

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
NOTES = []  # (슬라이드 번호, 대본) — 아래 SCRIPT 에서 채움


# ───────────────────────── 그리기 도우미 ─────────────────────────
def style_run(run, size, bold=False, color=INK):
    run.font.size, run.font.bold = Pt(size), bold
    run.font.color.rgb = color
    run.font.name = FONT
    rpr = run._r.get_or_add_rPr()
    for tag in ("a:ea", "a:cs"):  # 한글 글꼴도 같은 서체로
        el = rpr.find(qn(tag))
        if el is None:
            el = rpr.makeelement(qn(tag), {})
            rpr.append(el)
        el.set("typeface", FONT)


def text(slide, x, y, w, h, content, size=16, bold=False, color=INK, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, spacing=None):
    """content: 글 한 줄 또는 줄 목록. 줄은 (글, 크기, 굵게, 색) 으로 따로 꾸밀 수도 있음."""
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    lines = content if isinstance(content, list) else [content]
    for i, line in enumerate(lines):
        t, s, b, c = (line, size, bold, color) if isinstance(line, str) else (list(line) + [size, bold, color][len(line) - 1:])[:4]
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align
        if spacing:
            para.space_after = Pt(spacing)
        run = para.add_run()
        run.text = t
        style_run(run, s, b, c)
    return box


def rect(slide, x, y, w, h, fill=PAPER, line=None, shape=MSO_SHAPE.RECTANGLE):
    sh = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if line is None:
        sh.line.fill.background()
    else:
        sh.line.color.rgb = line
        sh.line.width = Pt(1)
    sh.shadow.inherit = False
    return sh


def new_slide(bg=WHITE):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = bg
    return slide


def content_slide(eyebrow, title):
    """흰 바탕 내용 장의 공통 틀: 빨간 네모 + 작은 영문 제목, 큰 제목, 아래쪽 꼬리말."""
    s = new_slide()
    rect(s, 0.6, 0.45, 0.2, 0.2, RED)
    text(s, 0.95, 0.4, 9, 0.3, eyebrow, 13, True, RED)
    text(s, 0.6, 0.78, 12.1, 0.8, title, 32, True, INK)
    n = len(prs.slides)
    text(s, 0.6, 7.03, 8, 0.3, "탐라아라길 양조장 · 미니프로젝트 포트폴리오", 11, False, MUTED)
    text(s, 11.9, 7.03, 0.83, 0.3, str(n), 11, False, MUTED, PP_ALIGN.RIGHT)
    return s


def picture_fit(slide, name, x, y, max_w, max_h):
    """그림을 비율을 지키며 (max_w × max_h) 칸에 맞춰 넣고 실제 (w, h) 를 돌려줌."""
    iw, ih = Image.open(IMG / name).size
    scale = min(max_w / iw, max_h / ih)
    w, h = iw * scale, ih * scale
    slide.shapes.add_picture(str(IMG / name), Inches(x), Inches(y), Inches(w), Inches(h))
    return w, h


def browser(slide, name, x, y, max_w, max_h, caption=None, marks=()):
    """브라우저 창 모양 틀 안에 웹 화면. 틀의 실제 높이를 돌려줌."""
    bar = 0.28
    iw, ih = Image.open(IMG / name).size
    scale = min((max_w - 0.16) / iw, (max_h - bar - 0.1) / ih)
    w, h = iw * scale, ih * scale
    fx = x + (max_w - (w + 0.16)) / 2
    rect(slide, fx, y, w + 0.16, h + bar + 0.1, PAPER, LINE, MSO_SHAPE.ROUNDED_RECTANGLE).adjustments[0] = 0.02
    for i, c in enumerate((RED, LINE, LINE)):
        rect(slide, fx + 0.14 + i * 0.16, y + 0.09, 0.09, 0.09, c, None, MSO_SHAPE.OVAL)
    slide.shapes.add_picture(str(IMG / name), Inches(fx + 0.08), Inches(y + bar), Inches(w), Inches(h))
    for mx, my, no in marks:  # 설명의 번호와 같은 빨간 동그라미를 화면 위에
        mark(slide, fx + 0.08 + mx * w, y + bar + my * h, no)
    if caption:
        text(slide, fx, y + h + bar + 0.16, w + 0.16, 0.3, caption, 13, False, MUTED, PP_ALIGN.CENTER)
    return fx, w + 0.16, h + bar + 0.1


def phone(slide, name, x, y, max_h, marks=()):
    """휴대폰 모양 틀 안에 앱(또는 휴대폰 폭) 화면. marks: 설명 번호와 같은 빨간 동그라미."""
    iw, ih = Image.open(IMG / name).size
    h = max_h - 0.2
    w = h * iw / ih
    rect(slide, x, y, w + 0.2, h + 0.2, INK, None, MSO_SHAPE.ROUNDED_RECTANGLE).adjustments[0] = 0.09
    slide.shapes.add_picture(str(IMG / name), Inches(x + 0.1), Inches(y + 0.1), Inches(w), Inches(h))
    for mx, my, no in marks:
        mark(slide, x + 0.1 + mx * w, y + 0.1 + my * h, no)
    return w + 0.2


def mark(slide, cx, cy, no, r=0.17):
    c = rect(slide, cx - r, cy - r, 2 * r, 2 * r, RED, WHITE, MSO_SHAPE.OVAL)
    c.line.width = Pt(2)
    text(slide, cx - r, cy - r, 2 * r, 2 * r, str(no), 13, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)


def takeaway(slide, line):
    """맨 아래 한 줄 정리 띠(왼쪽 빨간 선)."""
    rect(slide, 0.6, 6.2, 12.13, 0.62, PAPER)
    rect(slide, 0.6, 6.2, 0.07, 0.62, RED)
    text(slide, 0.9, 6.2, 11.7, 0.62, line, 16, True, INK, anchor=MSO_ANCHOR.MIDDLE)


def points(slide, items, x=8.35, y=1.78, w=4.4, gap=1.4):
    """오른쪽 설명 3가지: 빨간 번호 + 굵은 소제목 + 설명."""
    for i, (head, body) in enumerate(items):
        top = y + i * gap
        rect(slide, x, top, 0.38, 0.38, RED)
        text(slide, x, top, 0.38, 0.38, str(i + 1), 15, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
        text(slide, x + 0.55, top - 0.02, w - 0.55, 0.4, head, 20, True, INK)
        text(slide, x + 0.55, top + 0.42, w - 0.55, gap - 0.5, body, 16, False, MUTED)


def menu_slide(no, menu, title, image, items, line, caption=None, second=None, marks=(), eyebrow=None):
    """웹 메뉴 소개 장: 왼쪽 화면, 오른쪽 설명 3가지, 아래 한 줄 정리."""
    s = content_slide(eyebrow or f"WEB MENU {no:02d} · {menu}", title)
    if second is None:
        browser(s, image, 0.6, 1.78, 7.45, 3.85, caption, marks)
    else:  # 화면 두 장을 나란히
        browser(s, image, 0.6, 1.78, 3.65, 3.9, caption, marks)
        browser(s, second[0], 4.4, 1.78, 3.65, 3.9, second[1], second[2] if len(second) > 2 else ())
    points(s, items)
    takeaway(s, line)
    return s


def with_phone_slide(no, menu, title, web, phone_img, items, line, caps=(None, None), marks=((), ())):
    s = content_slide(f"WEB MENU {no:02d} · {menu}", title)
    fx, fw, fh = browser(s, web, 0.6, 1.78, 4.9, 3.85, caps[0], marks[0])
    phone(s, phone_img, 5.75, 1.78, 3.9, marks[1])
    if caps[1]:
        text(s, 5.75, 1.78 + 3.9 + 0.16, 2.4, 0.3, caps[1], 13, False, MUTED)
    points(s, items)
    takeaway(s, line)
    return s


# ───────────────────────── 슬라이드 ─────────────────────────
def cover():
    s = new_slide(INK)
    rect(s, 0.8, 0.9, 0.75, 0.75, RED)
    text(s, 0.8, 0.9, 0.75, 0.75, ["탐", "라"], 17, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    text(s, 0.8, 2.1, 6, 0.35, "MINI PROJECT PORTFOLIO", 14, True, GOLD)
    text(s, 0.8, 2.55, 6.4, 1.0, "탐라아라길 양조장", 44, True, WHITE)
    text(s, 0.8, 3.8, 6.2, 1.0, ["제주 술의 시작을 다시 빚습니다", ("제주 전통주와 양조장을 알리는 웹 · 앱", 18, False, RGBColor(0xBB, 0xBB, 0xBB))], 24, False, WHITE, spacing=6)
    text(s, 0.8, 6.3, 5, 0.6, ["Hong Hyunji", ("2026. 12", 14, False, RGBColor(0xBB, 0xBB, 0xBB))], 16, True, WHITE)
    fx, fw, fh = browser(s, "s-top.jpg", 7.3, 1.5, 5.4, 3.4)
    phone(s, "app-hero.jpg", 11.15, 3.1, 3.6)


def overview():
    s = content_slide("OVERVIEW", "누구에게 · 무엇을 · 어떻게")
    cols = [
        ("誰", "누구에게", ["제주를 찾는 관광객(19세 이상)", "전통주가 궁금한 2030 여행자", "체험 · 단체 · 선물 · 제휴 파트너"]),
        ("何", "무엇을", ["탐라아라길 양조장 · 회사 소개", "오메기술 · 고소리술의 역사", "실제 제주 술 20가지 · 체험"]),
        ("技", "어떤 콘텐츠로", ["웹사이트 + 휴대폰 앱(한 · 영 · 중)", "직접 해 보는 3D 고소리 · 술 빚기", "질문에 답하는 챗봇 '아라'"]),
    ]
    for i, (g, head, lines) in enumerate(cols):
        x = 0.6 + i * 4.1
        rect(s, x, 1.8, 3.93, 2.55, PAPER)
        rect(s, x + 0.25, 2.0, 0.55, 0.55, RED)
        text(s, x + 0.25, 2.0, 0.55, 0.55, g, 20, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
        text(s, x + 1.0, 2.0, 2.8, 0.55, head, 22, True, INK, anchor=MSO_ANCHOR.MIDDLE)
        text(s, x + 0.25, 2.8, 3.5, 1.5, ["· " + t for t in lines], 15, False, INK, spacing=4)
    text(s, 0.6, 4.62, 12, 0.4, "기능은 네 갈래 — 관광객이 쓰는 순서", 18, True, INK)
    steps = [("知", "알기", "역사 · 팸플릿 · 퀴즈"), ("探", "찾기", "도감 검색 · 챗봇 아라"), ("體", "경험", "3D 고소리 · 술 빚기"), ("通", "이어가기", "체험 예약 · 문의")]
    for i, (g, head, body) in enumerate(steps):
        x = 0.6 + i * 3.08
        rect(s, x, 5.15, 2.85, 1.55, WHITE, RED)
        text(s, x + 0.22, 5.28, 0.6, 0.5, g, 24, True, RED)
        text(s, x + 0.85, 5.33, 1.9, 0.45, head, 19, True, INK)
        text(s, x + 0.22, 5.98, 2.5, 0.6, body, 15, False, MUTED)
        if i < 3:
            text(s, x + 2.85, 5.75, 0.23, 0.4, "›", 20, True, RED, PP_ALIGN.CENTER)


def why():
    s = content_slide("WHY JEJU SOOL", "논이 귀한 섬이 만든, 다른 곳에 없는 술")
    stats = [("1~2%", "제주 경지 중 논의 비율", "그래서 쌀 대신 좁쌀(차조) · 보리로 빚었습니다"),
             ("10ha 미만", "지금의 제주 벼 재배 면적", "1982년 1,112ha에서 크게 줄었습니다"),
             ("13세기", "몽골이 전한 증류 '아락'", "오메기술을 내린 고소리술로 이어졌습니다")]
    for i, (big, head, body) in enumerate(stats):
        y = 1.85 + i * 1.45
        text(s, 0.6, y, 3.4, 0.7, big, 34, True, RED)
        text(s, 4.0, y + 0.02, 3.6, 0.4, head, 18, True, INK)
        text(s, 4.0, y + 0.45, 3.6, 0.8, body, 15, False, MUTED)
    browser(s, "s-liquors.jpg", 7.95, 1.8, 4.8, 3.6, "사이트의 '제주 술 이야기' 팸플릿")
    takeaway(s, "이 이야기가 관광객을 끌어들이는 콘텐츠 — 회사 소개보다 앞에 두었습니다")


def web_map():
    s = content_slide("WEB", "웹은 메뉴 8개 — 관광객의 마음 순서")
    browser(s, "s-top.jpg", 0.6, 1.78, 5.0, 3.7, "첫 화면 — [체험 프로그램 보기]로 바로 행동")
    rows = [("역사", "제주 술이 걸어온 길"), ("도감", "실제 제주 술 20가지"), ("양조장", "탐라아라길 이야기"), ("제품", "꽃술 3종"),
            ("빚는 법", "3D 고소리 · 술 빚기 체험"), ("체험", "찾아가는 양조장"), ("회사", "개요 · 사업 · 연혁"), ("문의", "예약 · 제휴")]
    groups = {0: "궁금증", 1: "구경", 4: "이해", 5: "행동", 6: "회사 알리기"}
    for i, (menu, body) in enumerate(rows):
        y = 1.78 + i * 0.5
        rect(s, 6.1, y, 0.38, 0.38, RED if i < 6 else INK)
        text(s, 6.1, y, 0.38, 0.38, str(i + 1), 14, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
        text(s, 6.65, y + 0.02, 1.4, 0.36, menu, 18, True, INK, anchor=MSO_ANCHOR.MIDDLE)
        text(s, 8.0, y + 0.02, 3.2, 0.36, body, 15, False, MUTED, anchor=MSO_ANCHOR.MIDDLE)
        if i in groups:
            text(s, 11.2, y + 0.02, 1.55, 0.36, groups[i], 13, True, RED, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
    takeaway(s, "궁금증 → 구경 → 이해 → 행동 순서로, 회사 이야기는 마지막에 짧게")


def build_slides():
    cover()
    overview()
    why()
    web_map()
    menu_slide(1, "역사", "탐라에서 오늘까지, 제주 술이 걸어온 길", "z-history.jpg", [
        ("시대 순 연표", "탐라 · 13세기 · 조선 · 1960년대 · 1990년대 · 오늘 여섯 시대"),
        ("몽골이 전한 증류 '아락'", "오메기술을 내린 고소리술로 이어진 이야기"),
        ("먹색 바탕", "옛이야기를 읽는 분위기로, 아래 팸플릿으로 자연스럽게 이어짐")],
        "역사를 누르면 → 제주 술이 어떻게 이어져 왔는지 연표로 보여 줍니다", "웹 — 역사 구역", marks=[(0.07, 0.5, 1), (0.24, 0.79, 2), (0.94, 0.1, 3)])
    menu_slide(2, "제주 술 이야기 · 퀴즈", "읽고, 뒤집어 맞혀 보는 이야기", "z-pamphlet.jpg", [
        ("여섯 장 팸플릿", "좁쌀의 섬 · 오메기떡 · 고소리 · 쉰다리 · 감귤 · 지켜 온 사람들"),
        ("'보러 가기' 버튼", "누르면 아래 도감이 그 종류로 바뀜, 장마다 출처 링크"),
        ("퀴즈 3문제", "카드를 눌러 뒤집으면 정답과 풀이 (O/X · 오메기떡 · 황감제)")],
        "읽기만 하지 않고, 맞혀 보며 기억하게 합니다", "팸플릿", ("z-quiz.jpg", "퀴즈 카드", [(0.5, 0.52, 3)]), marks=[(0.07, 0.17, 1), (0.31, 0.86, 2)])
    menu_slide(3, "도감", "실제 제주 술 20가지를 담은 전통주 도감", "z-catalog.jpg", [
        ("종류 탭 + 검색", "탁주 · 약주 · 증류주 · 과실주, 이름 · 양조장 · 지역 · 맛으로 찾기"),
        ("카드마다 5가지 정보", "양조장 · 도수 · 용량 · 어울리는 음식 · 출처 링크"),
        ("병은 직접 그린 그림", "사진 저작권을 피하려고 그렸고, 실제 병과 다르다고 표시")],
        "종류별로 보고, 이름 · 양조장 · 지역 · 맛으로 찾는 실제 제주 술 20가지", "탭 · 검색", ("z-cards.jpg", "카드", [(0.12, 0.64, 2), (0.12, 0.2, 3)]), marks=[(0.33, 0.64, 1)])
    menu_slide(0, "", "믿을 수 있는 정보만 — 출처 · 그림 · 확정 전", "z-cards.jpg", [
        ("출처 링크", "이름 · 도수 · 용량 · 원료는 공개 자료로 확인하고 카드마다 출처를 붙임"),
        ("병은 그림", "사진 저작권을 피하려 직접 그렸고 '실제 병과 다릅니다'라고 표시"),
        ("확정 전 표시", "회사 자료에 없는 체험 시간 · 인원 · 가격은 '예시 · 확정 전'")],
        "확인한 것만 보여 주고, 확인하지 못한 것은 '확정 전'이라고 밝힙니다", "도감 카드", ("d-program.jpg", "체험 프로그램", [(0.5, 0.41, 3)]), marks=[(0.07, 0.92, 1), (0.12, 0.2, 2)], eyebrow="ACCURACY")
    menu_slide(4, "양조장 · 제품", "탐라아라길 이야기와 꽃술", "z-story.jpg", [
        ("양조장 이야기", "제주본초에서 시작해 증류소주를 다시 빚는 양조장이 되기까지"),
        ("꽃술 3종", "탭으로 골라 보는 제품 소개 — 병과 꽃 그림이 있는 분홍 화면"),
        ("연도별 이야기", "2017 · 2019 … 연도마다 짧은 글로 이어 보여 줌")],
        "회사 소개는 관광객 이야기 다음에, 짧게 보여 줍니다", "양조장", ("z-flowers.jpg", "제품", [(0.62, 0.49, 2)]),
        marks=[(0.3, 0.56, 1), (0.72, 0.88, 3)])
    menu_slide(5, "빚는 법", "고소리를 돌려 보며 배우는 증류 원리", "z-process.jpg", [
        ("한 술독에서 세 가지 술", "탁주 · 약주 · 증류주가 갈라지는 과정을 단계별로"),
        ("3D 고소리", "끌어서 돌려 보고, [속 들여다보기]로 김이 이슬이 되는 길을 확인"),
        ("번호로 연결", "그림의 1 · 2 · 3이 설명 목록의 같은 부분을 가리킴")],
        "글로는 어려운 증류 원리를, 직접 돌려 보며 이해합니다", "술독에서 술까지", ("d-gosori.jpg", "3D 고소리 (앱은 단면 그림)", [(0.25, 0.45, 2), (0.62, 0.5, 3)]),
        marks=[(0.14, 0.53, 1)])
    menu_slide(6, "빚는 법 · 체험", "일곱 단계로 직접 빚는 나만의 제주 술", "z-brew-ferment.jpg", [
        ("곡식 → 찌기 → 누룩", "쌀 · 차조 · 보리를 고르고, 꾹 눌러 찌고, 누룩을 세 번 뿌림"),
        ("발효 → 거르기 → 숙성", "날짜 · 온도 슬라이더를 움직이면 도수가 바로 달라짐"),
        ("이름 짓고 병에 담기", "완성하면 비슷한 실제 제주 술을 추천")],
        "고른 대로 결과가 달라집니다 — 화면에 '학습용 대략값'이라고 밝혔습니다", "4단계 발효", ("z-brew-done.jpg", "7단계 완성", [(0.72, 0.37, 3)]),
        marks=[(0.14, 0.15, 1), (0.6, 0.63, 2)])
    with_phone_slide(7, "나의 도감", "빚은 술을 모으는 '나의 도감'", "w-my.jpg", "app-card.jpg", [
        ("로그인 없이 저장", "이 기기에만 최근 30병, 지우기 전에 한 번 더 확인"),
        ("카드마다 기록", "병 그림 · 도수 · 만든 법 · 빚은 날, 종류별 개수 요약"),
        ("비었을 때도 할 일", "[술 빚기 체험하기] 버튼, 저장이 막히면 안내 문구")],
        "체험이 끝나도 남아서, 다시 올 이유가 됩니다", ("웹 — 빈 도감", "앱 — 담긴 카드"),
        marks=([(0.5, 0.93, 1), (0.5, 0.6, 3)], [(0.5, 0.55, 2)]))
    with_phone_slide(8, "챗봇 아라", "헤드셋 낀 항아리 '아라'에게 물어보세요", "w-chat.jpg", "app-chat-ko.jpg", [
        ("근거로만 답함", "도감 20종 · 양조장 소개에 있는 것만 답하고, 가격 · 예약은 문의로"),
        ("안전하게", "처음 열면 개인정보 동의, 주제 밖 질문 거절, 답마다 음주 주의"),
        ("세 언어", "한국어 · English · 中文, 첫 인사는 제주어 '혼저 옵서예'")],
        "AI 키는 서버에만 있고, 화면은 서버 주소만 부릅니다", ("웹 — '달콤한 술을 추천해 줘'", "앱"),
        marks=([(0.78, 0.68, 1), (0.78, 0.95, 2)], [(0.5, 0.2, 3)]))
    menu_slide(9, "체험 · 문의", "체험이 끝나면, 실제 양조장으로", "z-experience.jpg", [
        ("찾아가는 양조장", "'찾아가는 양조장' 지정을 목표로 준비 중인 체험 공간"),
        ("문의", "체험 예약 · 단체 · 기업 선물 · 유통 제휴 · OEM"),
        ("프로그램 5가지", "클래스 · 스토리지 · 딜리버리 · 아카데미 · 공간")],
        "온라인 체험이 실제 방문 · 예약으로 이어지는 길", "체험", ("z-partner.jpg", "문의", [(0.2, 0.52, 2)]),
        marks=[(0.5, 0.44, 1), (0.5, 0.6, 3)])
    menu_slide(10, "관리자", "관리자 — 사람이 고치지 않고, AI 에게 시킨다", "d-admin.jpg", [
        ("말로 시키기", "'이 술 추가해 줘' — 추가 · 수정 · 삭제, 번역 채우기 · 정리까지"),
        ("AI 는 제안만", "AI 가 바꿀 내용을 미리 보여 주고, 한 번에 10개까지"),
        ("사람이 체크", "체크한 것만 도감에 반영, 지우기는 직접 체크해야 함")],
        "AI 는 틀릴 수 있어서, 반영은 반드시 사람이 합니다", "웹 — /admin (로컬 서버에서 캡처)",
        marks=[(0.45, 0.4, 1), (0.3, 0.6, 2), (0.2, 0.7, 3)])
    everyone()
    app_slide()
    architecture()
    challenges()
    built_with_ai()
    lessons()
    closing()


def everyone():
    s = content_slide("FOR EVERYONE", "관광객 누구나, 어떤 환경에서도")
    rows = [("韓", "세 언어", "한국어 · English · 中文 — 웹 주소(/en, /zh)와 앱 모두"),
            ("19", "나이 확인", "처음 들어오면 '19세 이상입니까?' — 30일 동안 다시 묻지 않음"),
            ("靜", "움직임 줄이기", "기기 설정을 따라 3D · 애니메이션을 멈춘 그림으로"),
            ("安", "꺼져도 괜찮게", "불러오는 중 · 결과 없음 · 오류 상태를 모든 화면에")]
    for i, (g, head, body) in enumerate(rows):
        y = 1.85 + i * 1.08
        rect(s, 0.6, y, 0.75, 0.75, RED)
        text(s, 0.6, y, 0.75, 0.75, g, 20, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
        text(s, 1.6, y, 5.2, 0.4, head, 20, True, INK)
        text(s, 1.6, y + 0.4, 5.2, 0.5, body, 15, False, MUTED)
    browser(s, "d-agegate.jpg", 7.3, 1.85, 5.45, 4.1, "처음 들어오면 나이 확인")
    takeaway(s, "서버가 꺼져 있어도 화면이 죽지 않게 — 오류 상태까지 만들었습니다")


def app_slide():
    s = content_slide("APP", "웹과 같은 내용을 휴대폰 앱(Flutter)으로")
    x = 0.6
    for name, cap in (("app-hero.jpg", "첫 화면"), ("app-gosori.jpg", "고소리 단면"), ("app-card.jpg", "나의 도감"), ("app-chat-ko.jpg", "챗봇")):
        w = phone(s, name, x, 1.78, 3.8)
        text(s, x, 1.78 + 3.8 + 0.1, w, 0.3, cap, 13, False, MUTED, PP_ALIGN.CENTER)
        x += w + 0.25
    points(s, [("같은 기능", "도감 검색 · 퀴즈 · 고소리 · 술 빚기 · 나의 도감 · 챗봇"),
               ("같은 글", "글 사전을 웹 한 곳에서 내보내 앱이 그대로 씀"),
               ("같은 규칙", "도수 계산 · 저장 모양을 같은 테스트로 확인")], x=8.9, y=1.78, w=3.85, gap=1.45)
    takeaway(s, "같은 것을 두 번 만들어도 어긋나지 않게 — 웹을 먼저 확인한 뒤 앱으로 옮깁니다")


def architecture():
    s = content_slide("ARCHITECTURE", "화면은 화면만, 데이터는 서버를 거쳐서")
    boxes = [("화면", "웹 Next.js · 앱 Flutter", "한 · 영 · 중 · 같은 글 사전"), ("서버", "FastAPI", "routers → services → repo"), ("DB", "Supabase", "전통주 · 양조장 데이터")]
    for i, (head, sub, body) in enumerate(boxes):
        x = 0.6 + i * 4.3
        rect(s, x, 1.9, 3.5, 2.05, PAPER, LINE)
        rect(s, x, 1.9, 3.5, 0.08, RED)
        text(s, x + 0.25, 2.2, 3.0, 0.45, head, 22, True, INK)
        text(s, x + 0.25, 2.75, 3.0, 0.4, sub, 17, True, RED)
        text(s, x + 0.25, 3.25, 3.0, 0.6, body, 15, False, MUTED)
        if i < 2:
            text(s, x + 3.5, 2.55, 0.8, 0.5, "→", 28, True, RED, PP_ALIGN.CENTER)
    text(s, 4.9, 4.05, 3.6, 0.35, "챗봇 · 관리자 AI 는 서버가 Gemini 를 대신 부름", 14, False, MUTED, PP_ALIGN.CENTER)
    ops = [("배포", "배포 표시를 붙인 커밋만 Vercel 이 배포"), ("검사", "GitHub Actions CI 가 테스트를 통과해야 배포"), ("테스트", "서버 117 · 웹 159 · 앱 175")]
    for i, (head, body) in enumerate(ops):
        x = 0.6 + i * 4.1
        text(s, x, 4.65, 3.8, 0.4, head, 18, True, INK)
        text(s, x, 5.1, 3.8, 0.8, body, 15, False, MUTED)
    takeaway(s, "비밀 키는 서버에만 — 화면 코드는 DB · AI · 외부 API 를 직접 부르지 않습니다")


def challenges():
    s = content_slide("CHALLENGES", "만들며 부딪힌 문제 7가지")
    rows = [("내용이 중구난방", "관광객의 순서(역사 → 도감 → … → 체험)로 다시 짬"),
            ("메뉴를 눌러도 엉뚱한 곳", "처음 4초 동안 위치를 다시 맞춤 · 앱은 실제 스크롤 위치로 계산"),
            ("글로는 어려운 증류 원리", "돌려 보는 3D 고소리 + 속 들여다보기"),
            ("한 번으로 끝나는 체험", "로그인 없이 모으는 '나의 도감'"),
            ("사진 저작권 · 확인 안 된 정보", "병 그림을 직접 + 출처 링크 + '예시 · 확정 전' 표시"),
            ("웹과 앱, 두 벌 유지", "글 사전 한 곳 · 같은 규칙 · 같은 테스트"),
            ("AI 가 만든 코드 믿기", "AGENTS.md 규칙 · 재현 테스트 · 실제 실행 · CHECKLIST")]
    text(s, 1.2, 1.7, 4.6, 0.3, "어려움", 14, True, RED)
    text(s, 6.2, 1.7, 6.5, 0.3, "이렇게 풀었다", 14, True, RED)
    for i, (hard, how) in enumerate(rows):
        y = 2.05 + i * 0.58
        rect(s, 0.6, y, 12.13, 0.5, PAPER if i % 2 == 0 else WHITE)
        text(s, 0.75, y, 0.4, 0.5, f"{i + 1}", 16, True, RED, anchor=MSO_ANCHOR.MIDDLE)
        text(s, 1.2, y, 4.8, 0.5, hard, 17, True, INK, anchor=MSO_ANCHOR.MIDDLE)
        text(s, 6.2, y, 6.45, 0.5, how, 15, False, INK, anchor=MSO_ANCHOR.MIDDLE)
    takeaway(s, "문제마다 '왜 막혔는지 → 어떻게 풀었는지 → 확인'을 기록했습니다 (포트폴리오 PDF 에 자세히)")


def built_with_ai():
    s = content_slide("BUILT WITH AI", "AI(Claude Code)와 함께 일한 방식")
    steps = [("규칙", "AGENTS.md 에 구조 · 보안 · 문구 규칙"), ("요청", "기능 하나씩 말로 요청"), ("테스트", "단위 · 화면 테스트 작성"),
             ("실행 확인", "크롬 · 에뮬레이터로 직접 눌러 봄"), ("기록 · 배포", "CHECKLIST 갱신 → 푸시 → 표시한 것만 배포")]
    for i, (head, body) in enumerate(steps):
        x = 0.6 + i * 2.45
        rect(s, x, 1.9, 2.2, 2.0, PAPER, LINE)
        rect(s, x, 1.9, 2.2, 0.08, RED)
        text(s, x + 0.2, 2.15, 1.0, 0.5, f"0{i + 1}", 22, True, RED)
        text(s, x + 0.2, 2.7, 1.9, 0.4, head, 19, True, INK)
        text(s, x + 0.2, 3.15, 1.85, 0.7, body, 14, False, MUTED)
        if i < 4:
            text(s, x + 2.2, 2.6, 0.25, 0.5, "›", 22, True, RED, PP_ALIGN.CENTER)
    for i, (big, small) in enumerate([("117", "서버 테스트"), ("159", "웹 테스트"), ("175", "앱 테스트"), ("3", "언어 동시 지원")]):
        x = 0.6 + i * 3.08
        text(s, x, 4.3, 2.8, 0.7, big, 34, True, RED)
        text(s, x, 5.0, 2.8, 0.4, small, 15, False, MUTED)
    takeaway(s, "내가 한 일 — 무엇을 만들지 정하고, 결과를 직접 확인하고, 틀린 것을 고치게 하는 것")


def lessons():
    s = content_slide("LESSONS", "만들면서 배운 세 가지")
    cols = [("對", "대상을 먼저 정하면 구조가 정해진다", "'관광객 + 회사 홍보'를 정하고 나서야 무엇을 앞에, 무엇을 짧게 둘지 정할 수 있었습니다."),
            ("見", "설명보다 해 보게 하는 것", "증류 원리는 3D로, 술 빚기는 체험으로 — 직접 만져 본 내용이 기억에 남습니다."),
            ("確", "AI 와 일할 때 확인은 내 몫", "AI 는 빠르지만 그럴듯하게 틀립니다. 테스트 · 실제 실행 · 기록으로 믿을 수 있게 했고, 관리자 AI 도 반영은 사람이 체크합니다.")]
    for i, (g, head, body) in enumerate(cols):
        x = 0.6 + i * 4.1
        rect(s, x, 1.85, 3.93, 4.1, PAPER)
        rect(s, x + 0.3, 2.15, 0.75, 0.75, RED)
        text(s, x + 0.3, 2.15, 0.75, 0.75, g, 24, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
        text(s, x + 0.3, 3.15, 3.4, 0.9, head, 20, True, INK)
        text(s, x + 0.3, 4.15, 3.4, 1.7, body, 15, False, MUTED)
    takeaway(s, "다음에도 '대상 → 구조 → 해 보기 → 확인' 순서로 만들겠습니다")


def closing():
    s = new_slide(INK)
    rect(s, 0.8, 0.9, 0.75, 0.75, RED)
    text(s, 0.8, 0.9, 0.75, 0.75, ["탐", "라"], 17, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    text(s, 0.8, 2.0, 6, 0.35, "NEXT", 14, True, GOLD)
    text(s, 0.8, 2.4, 6.2, 0.9, "다음 단계", 44, True, WHITE)
    text(s, 0.8, 3.55, 6.2, 0.5, "체험을 실제 방문으로 잇는 사이트로", 20, False, RGBColor(0xDD, 0xDD, 0xDD))
    text(s, 0.8, 4.4, 6.1, 2.2, ["· 회사 확인이 필요한 '예시 · 확정 전' 내용과 사진 사용 허락 확정",
                                  "· 실제 휴대폰에서 3D 고소리 · 나의 도감 손가락 조작 확인",
                                  "· 체험 예약을 문의 메일에서 온라인 예약으로"], 16, False, WHITE, spacing=8)
    rect(s, 7.6, 1.2, 5.1, 5.4, RGBColor(0x1C, 0x1C, 0x1C), RGBColor(0x33, 0x33, 0x33))
    text(s, 7.95, 1.5, 4.4, 0.4, "직접 둘러보기", 20, True, WHITE)
    for i, (head, url) in enumerate([("웹사이트", SITE), ("나의 도감", SITE + "/my"), ("술 빚기 체험", SITE + "/brew")]):
        y = 2.15 + i * 0.78
        text(s, 7.95, y, 4.4, 0.3, head, 13, True, GOLD)
        text(s, 7.95, y + 0.3, 4.5, 0.35, url, 15, False, WHITE)
    s.shapes.add_picture(str(ROOT / "qr_web.png"), Inches(7.95), Inches(4.6), Inches(1.65), Inches(1.65))
    text(s, 9.85, 5.0, 2.7, 0.4, "감사합니다", 22, True, WHITE)
    text(s, 9.85, 5.5, 2.7, 0.4, "휴대폰으로 찍어 보세요", 14, False, RGBColor(0xBB, 0xBB, 0xBB))


# ───────────────────────── 발표 대본 ─────────────────────────
# 장마다 (슬라이드 번호들, 이름, [(문장, 꼭 말할까?), ...]).
# "꼭 말할 문장"만 이으면 3분, 나머지(〔 〕 표시)는 시간이 남을 때 덧붙이거나 줄입니다.
E, O = True, False
SCRIPT = [
    ([1], "표지", [
        ("안녕하세요, 홍현지입니다. 제주 술을 알리는 웹과 앱, 탐라아라길 양조장을 소개하겠습니다.", E),
        ("제주에서 술을 빚는 양조장의 이야기를, 관광객이 직접 해 보며 알아 가도록 만든 프로젝트입니다.", O)]),
    ([2], "개요", [
        ("이 사이트의 주인공은 제주를 찾는 19세 이상 관광객입니다. 기능은 알기, 찾기, 경험, 이어가기 네 갈래입니다.", E),
        ("역사와 퀴즈로 알고, 도감과 챗봇으로 찾고, 3D 고소리와 술 빚기로 경험하고, 마지막에 체험 예약 문의로 이어집니다.", O),
        ("회사 홍보도 하지만, 관광객의 궁금증이 먼저라고 생각했습니다.", O)]),
    ([3], "왜 제주 술", [
        ("왜 제주 술일까요? 제주는 논이 경지의 1~2퍼센트뿐이라, 쌀 대신 좁쌀과 보리로 술을 빚었습니다.", E),
        ("13세기 몽골이 전한 증류법이 더해져 오메기술과 고소리술이 됐습니다.", E),
        ("제주의 벼 재배 면적은 1982년 1,112헥타르에서 지금은 10헥타르도 되지 않습니다.", O),
        ("다른 곳에 없는 이 이야기가, 이 사이트의 가장 큰 콘텐츠입니다.", O)]),
    ([4], "웹 구성", [
        ("웹은 메뉴 여덟 개로 이어집니다. 역사, 도감, 양조장, 제품, 빚는 법, 체험, 회사, 문의입니다.", E),
        ("관광객의 마음 순서대로, 궁금해하고, 구경하고, 이해하고, 마지막에 행동하게 했습니다.", E),
        ("처음에는 회사 소개가 앞에 길게 있었는데, 관광객이 술 이야기에 닿기 전에 떠날 것 같아 순서를 바꿨습니다.", O),
        ("첫 화면에는 바로 체험 프로그램 보기 버튼을 두었습니다.", O)]),
    ([5], "역사", [
        ("역사 메뉴는 탐라 시대부터 오늘의 작은 양조장까지, 제주 술이 걸어온 길을 연표로 보여 줍니다.", E),
        ("밭곡식으로 빚은 섬의 술에서 시작해, 13세기 증류, 조선의 오메기술과 고소리술, 사라질 뻔했던 1960년대, 무형문화재로 되살아난 1990년대를 거쳐 오늘에 이릅니다.", O),
        ("어두운 바탕으로 옛이야기를 읽는 분위기를 냈습니다.", O)]),
    ([6], "이야기·퀴즈", [
        ("이어지는 팸플릿은 여섯 장으로 넘겨 읽고, 끝의 퀴즈 카드를 뒤집어 정답을 맞혀 봅니다.", E),
        ("장마다 보러 가기 버튼을 누르면, 아래 도감이 그 종류로 바뀝니다.", O),
        ("퀴즈는 세 문제인데, 오메기떡 가운데에는 무엇이 있을까요? 정답은 구멍입니다.", O),
        ("장마다 출처 링크를 달았습니다.", O)]),
    ([7], "도감", [
        ("도감에는 실제 제주 술 스무 가지가 있습니다. 종류 탭과 이름, 양조장, 지역, 맛 검색으로 찾을 수 있습니다.", E),
        ("영어나 중국어 이름으로도 찾을 수 있습니다.", O),
        ("카드에는 양조장, 도수, 용량, 어울리는 음식, 출처가 들어 있습니다.", O)]),
    ([8], "정확성", [
        ("정보는 믿을 수 있어야 합니다. 카드마다 출처 링크를 달고, 병은 직접 그린 그림이라고 밝혔습니다.", E),
        ("회사 자료에 없는 체험 시간이나 가격은 예시, 확정 전이라고 표시했습니다.", E),
        ("실제 술 사진에는 저작권이 있어서, 병 모양을 직접 그리고 실제 병과 다르다고 적었습니다.", O),
        ("화면마다 학습용 결과물이고 공식 안내가 아니라는 표시도 넣었습니다.", O)]),
    ([9], "양조장·제품", [
        ("양조장과 제품 메뉴는 탐라아라길의 이야기와 꽃술 세 가지를 소개합니다.", O),
        ("제주본초에서 시작해 증류소주를 다시 빚는 양조장이 되기까지를 연도별로 보여 줍니다.", O)]),
    ([10], "빚는 법", [
        ("빚는 법에서는 한 술독에서 탁주, 약주, 증류주가 나뉘는 과정을 보고, 고소리를 3D로 돌려 봅니다.", E),
        ("속 들여다보기를 누르면 김이 올라 이슬이 되는 길이 보입니다.", O),
        ("그림의 번호와 설명의 번호가 같아서 어느 부분인지 바로 알 수 있고, 앱에서는 같은 치수의 단면 그림으로 보여 줍니다.", O)]),
    ([11], "술 빚기", [
        ("그다음 일곱 단계로 직접 술을 빚고, 이름을 지어 병에 담습니다.", E),
        ("곡식을 고르고, 찌고, 누룩을 뿌리고, 발효시키고, 거르고, 숙성합니다.", O),
        ("발효 날짜와 온도를 움직이면 도수가 바로 달라집니다.", O),
        ("완성하면 비슷한 실제 제주 술을 추천하고, 학습용 대략값이라고 밝혀 두었습니다.", O)]),
    ([12], "나의 도감", [
        ("빚은 술은 나의 도감에 쌓여서, 다시 찾아올 이유가 됩니다.", E),
        ("로그인 없이 이 기기에 최근 30병까지 저장하고, 지우기 전에는 한 번 더 물어봅니다.", O)]),
    ([13], "챗봇", [
        ("궁금한 건 챗봇 아라에게 물어보면 됩니다. 도감과 양조장 정보에 있는 것만 답하고, 가격이나 예약은 문의로 안내합니다.", E),
        ("처음 열면 개인정보 동의를 먼저 받고, 주제 밖 질문은 거절하고, 답마다 지나친 음주 주의를 알립니다.", O),
        ("첫 인사는 제주어로 혼저 옵서예, 어서 오세요입니다.", O)]),
    ([14], "체험·문의", [
        ("체험과 문의 메뉴는 실제 양조장 클래스와 예약으로 이어집니다.", O),
        ("클래스, 스토리지, 딜리버리 같은 프로그램과 단체, 기업 선물, 유통 제휴 문의를 받습니다.", O)]),
    ([15], "관리자", [
        ("관리자는 AI에게 말로 시킵니다. AI가 바꿀 내용을 제안하면, 사람이 확인해 체크한 것만 도감에 반영됩니다.", E),
        ("한 번에 10개까지, 지우기는 직접 체크해야 하고, 비밀번호와 AI 키는 서버에만 있습니다.", O),
        ("AI는 틀릴 수 있으니까, 반영은 반드시 사람이 합니다.", O)]),
    ([16], "누구나", [
        ("한국어, 영어, 중국어와 19세 확인도 지원합니다.", O),
        ("움직임 줄이기 설정을 따르고, 서버가 꺼져도 화면이 죽지 않게 오류 상태까지 만들었습니다.", O)]),
    ([17], "앱", [
        ("모든 기능은 Flutter 앱에도 같은 모양으로 있습니다.", O),
        ("글 사전은 웹 한 곳에서 내보내 앱이 그대로 쓰고, 도수 계산 같은 규칙은 같은 테스트로 확인합니다.", O)]),
    ([18], "구조", [
        ("구조는 화면은 화면만, 데이터는 서버를 거치게 나눴습니다.", O),
        ("비밀 키는 서버에만 있고, 챗봇과 관리자 AI도 서버가 Gemini를 대신 부릅니다.", O),
        ("GitHub에 올리면 테스트를 통과해야 Vercel이 자동으로 배포합니다.", O)]),
    ([19], "문제 7가지", [
        ("만들며 막힌 곳은 일곱 번이었고, 하나씩 풀었습니다.", E),
        ("내용 순서, 메뉴 이동, 증류 설명, 사진 저작권, 웹과 앱 맞추기, AI 코드 검증입니다.", O),
        ("예를 들어 메뉴를 눌러도 엉뚱한 곳에 멈추던 문제는, 사진이 늦게 불러와져 길이가 바뀌는 게 원인이라 처음 4초 동안 위치를 다시 맞추게 했습니다.", O)]),
    ([20], "AI와 일하기", [
        ("개발은 Claude Code와 했습니다. AI는 그럴듯하게 틀리기 때문에 규칙을 먼저 정하고, 테스트와 직접 실행으로 확인했습니다.", E),
        ("확인하지 못한 건 체크리스트에 미확인으로 남기고, 확인했다고 적지 않았습니다.", O),
        ("테스트는 서버 117개, 웹 159개, 앱 175개입니다.", O)]),
    ([21], "배운 점", [
        ("배운 점은 세 가지입니다. 대상을 먼저 정하기, 설명보다 해 보게 하기, 그리고 확인은 제 몫이라는 것입니다.", E),
        ("대상을 정하니 무엇을 앞에 두고 무엇을 짧게 할지 정해졌습니다.", O)]),
    ([22], "다음 단계", [
        ("사진 사용 허락 같은 회사 확인이 남았고, 학습용 결과물이라 공식 안내는 아닙니다. 화면의 QR로 둘러봐 주세요. 감사합니다.", E),
        ("다음에는 실제 휴대폰에서 3D와 나의 도감을 확인하고, 체험 예약을 온라인으로 잇고 싶습니다.", O)]),
]
RATE = 4.8  # 1초에 말하는 글자 수(공백 뺀 글자 기준)


def seconds(text):
    return max(2, round(len(text.replace(" ", "")) / RATE))


def set_note(slide, body):
    slide.notes_slide.notes_text_frame.text = body


def main():
    build_slides()
    assert len(prs.slides) == max(n for nums, *_ in SCRIPT for n in nums), (len(prs.slides), "대본 번호와 슬라이드 수가 다름")
    must_total = full_total = 0
    lines = ["# 발표 대본", "",
             "탐라아라길 양조장 · 슬라이드 번호는 `tamra_portfolio(new4).pptx` 기준. 같은 내용이 PPT 발표자 노트에도 들어 있습니다.", "",
             "- **꼭 말할 문장**만 이으면 약 3분, **〔 〕 안의 문장**은 시간이 남을 때 덧붙이거나 줄이세요.",
             "- 시간은 글자 수로 계산한 값입니다(1초에 약 4.8자). 소리 내어 읽어 보고 줄이세요.", "",
             "| 슬라이드 | 꼭 / 전체 | 대본 |", "|---|---|---|"]
    for nums, name, sents in SCRIPT:
        must = "".join(t for t, e in sents if e)
        full_text = " ".join(t if e else f"〔{t}〕" for t, e in sents)
        m_sec, f_sec = sum(seconds(t) for t, e in sents if e), sum(seconds(t) for t, _ in sents)
        must_total += m_sec
        full_total += f_sec
        for n in nums:
            set_note(prs.slides[n - 1], f"[{name} · 꼭 {m_sec}초 / 전체 {f_sec}초]" + chr(10) + full_text)
        lines.append(f"| {'·'.join(map(str, nums))} {name} | {m_sec} / {f_sec}초 | {full_text} |")
    lines += ["", f"**합계: 꼭 말할 문장 약 {must_total}초, 전부 말하면 약 {full_total}초.**", "",
              "3분(180초)에 맞추려면 〔 〕 문장을 빼고, 그래도 길면 16번 → 17번 → 14번 순서로 빼세요."]
    MD.write_text(chr(10).join(lines) + chr(10), encoding="utf-8")
    prs.save(OUT)
    print("저장:", OUT.name, "| 슬라이드", len(prs.slides), "장 | 대본: 꼭", must_total, "초 / 전체", full_total, "초")


if __name__ == "__main__":
    main()
