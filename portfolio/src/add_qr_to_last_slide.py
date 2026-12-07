"""PPT 마지막 슬라이드(다음 단계)의 '직접 둘러보기' 카드에 웹으로 가는 QR 코드를 넣습니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_qr_to_last_slide.py

발표장에서 화면의 QR 을 찍어 바로 열 수 있게 하려는 것입니다. 이미 QR 이 있으면 아무것도 하지 않습니다.
"""
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Emu

ROOT = Path(__file__).resolve().parent.parent
PPTX = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "tamra_portfolio(new3).pptx"  # 인자로 다른 파일(미리보기용 복사본)도 가능
QR = ROOT / "qr_web.png"


def main():
    prs = Presentation(PPTX)
    slide = prs.slides[len(prs.slides) - 1]
    if any(sh.name == "qr" for sh in slide.shapes):
        print("이미 QR 이 있습니다.")
        return
    card = next(sh for sh in slide.shapes if sh.name == "links-card")
    thanks = next(sh for sh in slide.shapes if sh.has_text_frame and sh.text_frame.text == "감사합니다")
    size = Emu(1280160)  # 약 3.5cm — 발표장 화면에서 휴대폰으로 찍기에 충분한 크기
    card.height = Emu(5029200)  # 카드를 아래로 늘려 QR 자리를 만듦
    left = thanks.left
    top = Emu(5074920)
    pic = slide.shapes.add_picture(str(QR), left, top, size, size)
    pic.name = "qr"
    thanks.left = Emu(left + size + 228600)  # '감사합니다' 는 QR 오른쪽으로
    thanks.top = Emu(top + 457200)
    note = slide.shapes.add_textbox(thanks.left, Emu(thanks.top + 411480), Emu(2400000), Emu(320040))
    note.name = "qr-note"
    note.text_frame.text = "휴대폰으로 찍어 보세요"
    run = note.text_frame.paragraphs[0].runs[0]
    run.font.size = Emu(152400)  # 12pt
    src_run = thanks.text_frame.paragraphs[0].runs[0]
    run.font.name = src_run.font.name
    run.font.color.rgb = RGBColor(0xA6, 0xA6, 0xA6)  # 어두운 바탕에서 보이는 회색
    prs.save(PPTX)
    print("QR 추가:", PPTX.name)


if __name__ == "__main__":
    main()
