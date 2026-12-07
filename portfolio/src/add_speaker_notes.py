"""3분 발표 대본을 PPT 발표자 노트에 넣고, 같은 내용을 마크다운 파일로도 저장합니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_speaker_notes.py

슬라이드 번호는 tamra_portfolio(new3).pptx 기준(1부터). 여러 번 실행해도 노트를 덮어쓸 뿐이라 안전합니다.
"""
from pathlib import Path

from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
PPTX = ROOT / "tamra_portfolio(new3).pptx"
MD = ROOT / "tamra_script(new3).md"

# (슬라이드 번호들, 이름, 초, 대본)
SCRIPT = [
    ([1], "표지", 8, "안녕하세요, 홍현지입니다. 제가 만든 탐라아라길 양조장의 웹과 앱을 소개하겠습니다."),
    ([3], "개요", 15, "대상은 제주를 찾는 19세 이상 관광객입니다. 이분들께 회사 소개, 제주 술의 역사, 실제 술 스무 가지, 찾아가는 체험을 웹과 휴대폰으로 보여 드립니다."),
    ([4], "왜 제주 술", 16, "제주는 논이 경지의 1~2퍼센트뿐이라 쌀 대신 좁쌀과 보리로 술을 빚었습니다. 13세기 몽골이 전한 증류법이 오메기술과 고소리술로 이어졌습니다."),
    ([5], "만든 문제", 12, "만들며 막힌 문제가 일곱 가지였습니다. 내용 순서, 메뉴 이동, 증류 설명, 사진 저작권, 웹·앱 맞추기, AI 코드 확인을 하나씩 풀었습니다."),
    ([14], "역사", 10, "역사는 탐라 시대부터 오늘의 작은 양조장까지, 연표와 여섯 장 팸플릿으로 읽습니다."),
    ([15], "도감", 12, "도감에는 실제 제주 술 스무 가지가 있습니다. 종류별로 보거나 이름·지역·맛으로 검색합니다. 병 그림은 직접 그렸고, 실제와 다르다고 표시했습니다."),
    ([16], "관리자", 15, "관리자는 AI에게 말로 시켜 술을 추가·수정·삭제합니다. AI는 제안만 하고, 사람이 확인해 체크한 것만 반영됩니다. 비밀번호와 AI 키는 서버에만 있습니다."),
    ([17, 18], "고소리, 빚기", 18, "고소리는 웹에서 3D로 돌려 보며 증류 원리를 익힙니다. 이어서 곡식부터 발효, 숙성까지 일곱 단계로 나만의 술을 빚고, 고른 대로 결과가 달라집니다."),
    ([19], "나의 도감", 8, "빚은 술은 나의 도감에 모여, 다시 올 이유가 됩니다."),
    ([20], "챗봇", 15, "챗봇 아라는 도감과 양조장 정보만 근거로 답하고, 모르는 가격이나 예약은 문의로 안내합니다. 개인정보 동의와 음주 주의도 넣었습니다."),
    ([21], "방문", 10, "온라인 체험은 실제 양조장 클래스와 예약 문의로 이어집니다."),
    ([22], "누구나", 8, "한국어·영어·중국어, 나이 확인, 움직임 줄이기까지, 누구나 쓰게 했습니다."),
    ([23, 24], "구조, AI", 15, "화면은 화면만, 데이터는 서버를 거치게 했습니다. 개발은 Claude Code와 했는데, AI는 그럴듯하게 틀리기 때문에 규칙을 정하고 테스트와 직접 실행으로 확인했습니다."),
    ([25], "배운 점", 8, "배운 점은 세 가지입니다. 대상을 먼저 정하고, 설명보다 해 보게 하고, 확인은 내 몫입니다."),
    ([26], "다음 단계", 10, "사진 사용 허락처럼 회사 확인이 필요한 부분이 남았습니다. 학습용 결과물이며 공식 안내가 아닙니다. QR로 직접 둘러보세요. 감사합니다."),
]
SKIPPED = "(말하지 않고 넘기는 장 — 5번에서 한 번에 설명했습니다. 시간이 남으면 한 문장만.)"
NOTE_TOP = "시간이 넘으면 21 → 22 → 19번 순서로 뺍니다."


def main():
    prs = Presentation(PPTX)
    spoken = {n for nums, *_ in SCRIPT for n in nums}
    for nums, name, sec, text in SCRIPT:
        for n in nums:
            tail = "" if len(nums) == 1 else f" (슬라이드 {nums[0]}·{nums[1]} 묶음)"
            prs.slides[n - 1].notes_slide.notes_text_frame.text = f"[{name} · {sec}초{tail}]\n{text}"
    for n in range(1, len(prs.slides) + 1):
        if n not in spoken:
            prs.slides[n - 1].notes_slide.notes_text_frame.text = SKIPPED
    prs.save(PPTX)

    total = sum(s for _, _, s, _ in SCRIPT)
    lines = ["# 발표 대본 (3분)", "", "탐라아라길 양조장 · 슬라이드 번호는 `tamra_portfolio(new3).pptx` 기준. 같은 내용이 PPT 발표자 노트에도 들어 있습니다.", "",
             "| 슬라이드 | 시간 | 대본 |", "|---|---|---|"]
    for nums, name, sec, text in SCRIPT:
        lines.append(f"| {'·'.join(map(str, nums))} {name} | {sec}초 | {text} |")
    lines += ["", f"합계 {total}초.", "", f"- {NOTE_TOP}", "- 2번, 6~12번은 말하지 않고 넘깁니다(5번에서 묶어 설명)."]
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("노트", len(prs.slides), "장 | 합계", total, "초 |", MD.name)


if __name__ == "__main__":
    main()
