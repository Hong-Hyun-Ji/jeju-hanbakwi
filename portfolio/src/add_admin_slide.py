"""포트폴리오 PPT 에 "관리자 + AI 에게 시키기" 슬라이드를 더하고, 도감 · 목차 · 배운 점 슬라이드의 글을 맞춥니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_admin_slide.py

'전통주 도감' 슬라이드(15번)의 틀(브라우저 화면 + 숫자 세 개)을 복사해 그 뒤에 새 슬라이드를 만듭니다.
이미 관리자 슬라이드가 있으면 새로 만들지 않습니다(여러 번 실행해도 안전).
그림은 portfolio/src/img/d-admin.jpg (로컬 서버에서 캡처한 관리자 화면).
"""
import copy
from pathlib import Path

from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
PPTX = ROOT / "tamra_portfolio(new3).pptx"
IMG = ROOT / "src" / "img" / "d-admin.jpg"
SOURCE_INDEX = 14  # '전통주 도감' 슬라이드(0부터 센 번호)


def set_runs(shape, *texts):
    """첫 문단의 글자 덩어리(run)마다 글만 바꿉니다. 글꼴 · 크기 · 색은 그대로."""
    runs = shape.text_frame.paragraphs[0].runs
    for run, text in zip(runs, texts):
        run.text = text
    for extra in runs[len(texts):]:
        extra._r.getparent().remove(extra._r)


def find(slide, name, text=None):
    for sh in slide.shapes:
        if sh.name == name and (text is None or (sh.has_text_frame and sh.text_frame.text.startswith(text))):
            return sh
    raise KeyError((name, text))


def has_text(slide, text):
    return any(sh.has_text_frame and sh.text_frame.text == text for sh in slide.shapes)


def main():
    prs = Presentation(PPTX)
    if any(has_text(s, "ADMIN") for s in prs.slides):
        print("이미 관리자 슬라이드가 있습니다. 나머지 글만 확인합니다.")
    else:
        src = prs.slides[SOURCE_INDEX]
        new = prs.slides.add_slide(src.slide_layout)
        for sh in list(new.shapes):  # add_slide 가 만든 빈 자리표시자는 지우고 원본을 그대로 옮김
            sh._element.getparent().remove(sh._element)
        for sh in src.shapes:
            if sh.shape_type == 13:  # 그림은 관리자 화면으로 바꿔 끼움
                new.shapes.add_picture(str(IMG), sh.left, sh.top, sh.width, sh.height)
            else:
                new.shapes._spTree.append(copy.deepcopy(sh._element))
        stats = [sh for sh in new.shapes if sh.name == "stat"]
        set_runs(find(new, "eyebrow"), "ADMIN")
        set_runs(find(new, "Text 0"), "관리자 — 사람이 고치지 않고, AI 에게 시킨다")
        for stat, (big, small) in zip(stats, [("AI", " 는 제안만"), ("3", " 가지 일"), ("10", " 개까지")]):
            set_runs(stat, big, small)
        set_runs(find(new, "Text 8"), "사람이 확인해 체크한 것만 도감에 반영")
        set_runs(find(new, "Text 10"), "추가 · 수정 · 삭제 (번역 채우기 · 정리도)")
        set_runs(find(new, "Text 12"), "한 번에 바꿀 수 있는 한도 · 삭제는 직접 체크")
        set_runs(find(new, "Text 13"), "관리자 비밀번호와 AI 키는 서버에만 — 화면에는 없어요")
        ids = prs.slides._sldIdLst  # 새 슬라이드를 맨 뒤에서 '도감' 바로 뒤로 옮김
        element = ids[-1]
        ids.remove(element)
        ids.insert(SOURCE_INDEX + 1, element)

    catalog = prs.slides[SOURCE_INDEX]
    label = find(catalog, "Text 10")
    if "검색" not in label.text_frame.text:
        set_runs(label, "종류 탭 + 이름 · 지역 · 맛 검색")

    contents = prs.slides[1]
    node = find(contents, "Text 14")
    if "관리자" not in node.text_frame.text:
        lines = node.text_frame.paragraphs
        lines[1].runs[0].text = "술 빚기 체험 · 나의 도감 · 관리자 · 양조장"
        for extra in lines[1].runs[1:]:
            extra._r.getparent().remove(extra._r)

    lessons = next(s for s in prs.slides if has_text(s, "LESSONS"))
    body = find(lessons, "Text 17")
    if "관리자" not in body.text_frame.text:
        run = body.text_frame.paragraphs[0].runs[0]
        run.text = run.text.rstrip() + " 관리자 AI 도 제안만 하고, 반영은 사람이 체크합니다."

    prs.save(PPTX)
    print("저장:", PPTX, "| 슬라이드", len(prs.slides), "장")


if __name__ == "__main__":
    main()
