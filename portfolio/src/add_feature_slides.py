"""포트폴리오 PPT 에 기능 설명 슬라이드 두 장을 더합니다: '기능 한눈에'(개요 뒤) 와 '제주 술 이야기 · 퀴즈'(역사 뒤).

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_feature_slides.py [파일.pptx]

이미 있는 슬라이드(체험 · 관광객 누구나)의 틀을 복사해 글과 그림만 바꿉니다. 이미 만들어져 있으면 아무것도 하지 않습니다.
그림: portfolio/src/img/d-hero.jpg(첫 화면), d-quiz.jpg(퀴즈 카드를 뒤집은 화면, 배포된 사이트에서 캡처).
"""
import copy
import sys
from pathlib import Path

from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
PPTX = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "tamra_portfolio(new3).pptx"
IMG = ROOT / "src" / "img"


def eyebrow(slide):
    for sh in slide.shapes:
        if sh.name == "eyebrow" and sh.has_text_frame:
            return sh.text_frame.text
    return None


def find_slide(prs, name):
    return next(s for s in prs.slides if eyebrow(s) == name)


def set_runs(shape, text):
    """첫 글자 덩어리만 글을 바꾸고 나머지는 지웁니다. 글꼴 · 크기 · 색은 그대로."""
    runs = shape.text_frame.paragraphs[0].runs
    runs[0].text = text
    for extra in runs[1:]:
        extra._r.getparent().remove(extra._r)


def clone(prs, src, picture, after):
    new = prs.slides.add_slide(src.slide_layout)
    for sh in list(new.shapes):
        sh._element.getparent().remove(sh._element)
    for sh in src.shapes:
        if sh.shape_type == 13:
            new.shapes.add_picture(str(picture), sh.left, sh.top, sh.width, sh.height).name = sh.name
        else:
            new.shapes._spTree.append(copy.deepcopy(sh._element))
    ids = prs.slides._sldIdLst
    element = ids[-1]
    ids.remove(element)
    ids.insert(list(prs.slides).index(after) + 1, element)
    return new


def texts(slide, prefix):
    return [sh for sh in slide.shapes if sh.name.startswith(prefix)]


def main():
    prs = Presentation(PPTX)
    made = []

    if not any(eyebrow(s) == "STORY · QUIZ" for s in prs.slides):
        quiz = clone(prs, find_slide(prs, "VISIT"), IMG / "d-quiz.jpg", find_slide(prs, "HISTORY"))
        set_runs(next(sh for sh in quiz.shapes if sh.name == "eyebrow"), "STORY · QUIZ")
        set_runs(next(sh for sh in quiz.shapes if sh.name == "Text 0"), "읽고, 뒤집어 맞혀 보는 제주 술 이야기")
        by_name = {sh.name: sh for sh in quiz.shapes}
        rows = [
            ("여섯 장 팸플릿", "버튼으로 넘겨 읽는 여섯 장 이야기"),
            ("'보러 가기' 버튼", "누르면 아래 도감이 그 종류로 바뀜"),
            ("퀴즈 3문제", "카드를 눌러 뒤집으면 정답과 풀이"),
            ("출처", "장마다 자료 이름과 링크를 함께 적음"),
        ]
        for (head, body), (h, b) in zip(rows, [("Text 7", "Text 8"), ("Text 9", "Text 10"), ("Text 11", "Text 12"), ("Text 13", "Text 14")]):
            set_runs(by_name[h], head)
            set_runs(by_name[b], body)
        set_runs(by_name["Text 15"], "읽기만 하지 않고, 맞혀 보며 기억하게")
        made.append("STORY · QUIZ")

    if not any(eyebrow(s) == "FEATURES" for s in prs.slides):
        feat = clone(prs, find_slide(prs, "FOR EVERYONE"), IMG / "d-hero.jpg", find_slide(prs, "OVERVIEW"))
        set_runs(next(sh for sh in feat.shapes if sh.name == "eyebrow"), "FEATURES")
        set_runs(next(sh for sh in feat.shapes if sh.name == "Text 0"), "관광객이 쓰는 기능 한눈에")
        by_name = {sh.name: sh for sh in feat.shapes}
        seals = [sh for sh in feat.shapes if sh.name == "seal-text"]
        rows = [
            ("知", "알기", "역사 연표 · 여섯 장 팸플릿 · 퀴즈 3문제"),
            ("探", "찾기", "도감 20가지 검색 · 종류 탭 · 챗봇 '아라'에게 질문"),
            ("體", "경험", "3D 고소리 · 술 빚기 7단계 · 나의 도감에 저장"),
            ("通", "이어가기", "체험 예약 · 단체 · 선물 문의 · 세 언어 · 웹과 앱"),
        ]
        for seal, (glyph, head, body), (h, b) in zip(seals, rows, [("Text 9", "Text 10"), ("Text 13", "Text 14"), ("Text 17", "Text 18"), ("Text 21", "Text 22")]):
            set_runs(seal, glyph)
            set_runs(by_name[h], head)
            set_runs(by_name[b], body)
        made.append("FEATURES")

    prs.save(PPTX)
    print("추가:", made or "없음(이미 있음)", "| 슬라이드", len(prs.slides), "장")


if __name__ == "__main__":
    main()
