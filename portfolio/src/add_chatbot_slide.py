"""포트폴리오 PPT 에 챗봇 "아라" 슬라이드를 더하고, 목차 · 구조 슬라이드의 글을 맞춥니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_chatbot_slide.py

'나의 도감' 슬라이드(18번)의 틀(휴대폰 두 대 + 네 가지 설명)을 복사해 그 뒤에 새 슬라이드를 만듭니다.
이미 챗봇 슬라이드가 있으면 아무것도 하지 않습니다(여러 번 실행해도 안전).
그림은 portfolio/src/img/app-chat-ko.jpg · app-chat-en.jpg (에뮬레이터 캡처).
"""
import copy
from pathlib import Path

from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
PPTX = ROOT / "tamra_portfolio(new3).pptx"
IMG = ROOT / "src" / "img"
SOURCE_INDEX = 17  # '나의 도감' 슬라이드(0부터 센 번호)

ITEMS = [
    ("무엇이든", "전통주 20종과 양조장 소개를 근거로, 궁금한 걸 바로 답해요"),
    ("지어내지 않게", "근거에 없는 가격 · 예약은 모른다고 하고 '문의' 구역으로 안내해요"),
    ("동의 · 안전", "처음 열면 개인정보 동의부터, 주제 밖 질문은 거절, 답마다 지나친 음주 주의"),
    ("어디서든", "웹 · 앱 · 한국어 · 영어 · 中文. AI 키는 서버에만 두고 화면은 서버만 부름"),
]


def set_text(shape, *lines):
    """첫 글자 모양(글꼴 · 크기 · 색)은 그대로 두고 글만 바꿉니다. 문단이 여럿이면 줄 수에 맞춥니다."""
    paragraphs = shape.text_frame.paragraphs
    for para, text in zip(paragraphs, lines):
        runs = para.runs
        runs[0].text = text
        for extra in runs[1:]:
            extra._r.getparent().remove(extra._r)


def find(slide, name_startswith, text=None):
    for sh in slide.shapes:
        if sh.name.startswith(name_startswith) and (text is None or (sh.has_text_frame and sh.text_frame.text.startswith(text))):
            return sh
    raise KeyError((name_startswith, text))


def main():
    prs = Presentation(PPTX)
    if any(sh.has_text_frame and sh.text_frame.text == "AI CHATBOT" for s in prs.slides for sh in s.shapes):
        print("이미 챗봇 슬라이드가 있습니다. 목차 · 구조 글만 확인합니다.")
        new = None
    else:
        src = prs.slides[SOURCE_INDEX]
        new = prs.slides.add_slide(src.slide_layout)
        for sh in list(new.shapes):  # add_slide 가 만든 빈 자리표시자는 지우고 원본을 그대로 옮김
            sh._element.getparent().remove(sh._element)
        shots = [IMG / "app-chat-ko.jpg", IMG / "app-chat-en.jpg"]
        pic_no = 0
        for sh in src.shapes:
            if sh.shape_type == 13:  # 그림은 새 그림으로 바꿔 끼움
                new.shapes.add_picture(str(shots[pic_no]), sh.left, sh.top, sh.width, sh.height)
                pic_no += 1
            else:
                new.shapes._spTree.append(copy.deepcopy(sh._element))
        for sh in new.shapes:
            if sh.name == "eyebrow":
                set_text(sh, "AI CHATBOT")
            elif sh.name.startswith("Text 0"):
                set_text(sh, "헤드셋 낀 항아리 '아라'에게 물어보세요")
        # 네 가지 설명(소제목 Text 6·9·12·15, 설명 Text 7·10·13·16)
        for (title, body), head_no, body_no in zip(ITEMS, (6, 9, 12, 15), (7, 10, 13, 16)):
            set_text(find(new, f"Text {head_no}"), title)
            set_text(find(new, f"Text {body_no}"), body)
        # 새 슬라이드를 맨 뒤에서 '나의 도감' 바로 뒤로 옮김
        ids = prs.slides._sldIdLst
        element = ids[-1]
        ids.remove(element)
        ids.insert(SOURCE_INDEX + 1, element)

    contents = prs.slides[1]
    node = find(contents, "Text 14")
    if "챗봇" not in node.text_frame.text:
        set_text(node, "역사 · 도감 · 3D 고소리 · 챗봇", "술 빚기 체험 · 나의 도감 · 양조장")
    arch = next(s for s in prs.slides if any(sh.has_text_frame and sh.text_frame.text == "ARCHITECTURE" for sh in s.shapes))
    server = find(arch, "Text 11")
    if "Gemini" not in server.text_frame.text:
        set_text(server, "routers → services → repo", "화면은 이 주소로만 · 챗봇은 서버가 Gemini 를 대신 부름")
    prs.save(PPTX)
    print("저장:", PPTX, "| 슬라이드", len(prs.slides), "장")


if __name__ == "__main__":
    main()
