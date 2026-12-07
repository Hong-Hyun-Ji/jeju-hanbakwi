"""3분 발표 대본을 PPT 발표자 노트에 넣고, 같은 내용을 마크다운 파일로도 저장합니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python portfolio/src/add_speaker_notes.py

슬라이드 번호는 tamra_portfolio(new3).pptx 기준(1부터). 여러 번 실행해도 노트를 덮어쓸 뿐이라 안전합니다.
"""
from pathlib import Path

import copy

from pptx import Presentation

ROOT = Path(__file__).resolve().parent.parent
PPTX = ROOT / "tamra_portfolio(new3).pptx"
MD = ROOT / "tamra_script(new3).md"

# (슬라이드 번호들, 이름, 초, 대본)
SCRIPT = [
    ([1], "표지", 10, "안녕하세요, 홍현지입니다. 오늘은 제주 술을 알리는 웹과 앱, 탐라아라길 양조장을 3분 안에 소개하겠습니다."),
    ([3, 4], "개요, 기능 한눈에", 18, "이 사이트의 주인공은 제주를 찾는 19세 이상 관광객입니다. 기능은 네 갈래입니다. 역사와 퀴즈로 알고, 도감과 챗봇으로 찾고, 3D와 술 빚기로 경험하고, 예약 문의로 이어집니다."),
    ([5], "왜 제주 술", 14, "왜 제주 술일까요? 논이 경지의 1~2퍼센트뿐이라 쌀 대신 좁쌀과 보리로 빚었고, 13세기 몽골의 증류법이 더해져 오메기술과 고소리술이 됐습니다."),
    ([6], "만든 문제", 12, "만들면서 막힌 곳이 일곱 번 있었습니다. 내용 순서, 메뉴 이동, 증류 설명, 사진 저작권, 웹과 앱 맞추기, AI 코드 검증입니다."),
    ([15, 16], "역사, 퀴즈", 16, "역사는 탐라 시대부터 오늘까지 연표와 여섯 장 팸플릿으로 읽습니다. 끝에는 퀴즈 세 장이 있어서, 카드를 뒤집어 정답을 맞혀 봅니다. 맞히다 보면 제주 술 이야기가 기억에 남습니다."),
    ([17], "도감", 13, "도감에는 실제 제주 술 스무 가지가 있고, 종류 탭과 이름, 지역, 맛 검색으로 찾습니다. 병 그림은 직접 그렸고 실제와 다르다고 표시했습니다."),
    ([18], "관리자", 14, "관리자는 AI에게 말로 시킵니다. '이 술 추가해 줘' 하면 AI가 제안하고, 사람이 확인해 체크한 것만 반영됩니다. AI는 틀릴 수 있으니까요."),
    ([19, 20], "고소리, 빚기", 15, "고소리는 3D로 돌려 보며 증류 원리를 익히고, 이어서 일곱 단계로 직접 술을 빚습니다. 고른 대로 다른 술이 나오고, 솥과 몸통, 귀때는 번호로 설명과 이어집니다."),
    ([21], "나의 도감", 6, "빚은 술은 나의 도감에 쌓여서, 다시 찾아올 이유가 됩니다."),
    ([22], "챗봇", 13, "챗봇 아라는 도감과 양조장 정보에 있는 것만 답하고, 가격이나 예약은 문의로 안내합니다. 개인정보 동의와 음주 주의도 넣었습니다."),
    ([23], "방문", 5, "체험은 실제 양조장 클래스와 예약 문의로 이어집니다."),
    ([24], "누구나", 5, "세 언어, 19세 확인, 움직임 줄이기도 지원합니다."),
    ([25, 26], "구조, AI", 17, "구조는 화면은 화면만, 데이터는 서버를 거치게 나눴습니다. 개발은 Claude Code와 했는데, AI는 그럴듯하게 틀리기 때문에 규칙을 정하고 테스트와 직접 실행으로 확인했습니다."),
    ([27], "배운 점", 10, "배운 점은 세 가지입니다. 대상을 먼저 정하기, 설명보다 해 보게 하기, 그리고 확인은 제 몫이라는 것입니다."),
    ([28], "다음 단계", 12, "사진 사용 허락 같은 회사 확인이 남아 있고, 학습용 결과물이라 공식 안내는 아닙니다. 화면의 QR로 직접 둘러봐 주세요. 감사합니다."),
]

# 말하지 않고 넘기는 장: 노트에는 "시간이 남을 때" 쓸 한 문장만 적습니다. (7~14번이 문제 7가지 + 결과)
SKIPPED = {
    2: "목차 장 — 넘깁니다. (바로 3번 개요로)",
    7: "내용이 중구난방이라 관광객이 읽는 순서로 다시 짰습니다.",
    8: "그 결과 역사 → 도감 → 양조장 순으로, 회사 소개는 맨 뒤에 짧게 두었습니다.",
    9: "메뉴를 눌렀는데 엉뚱한 곳에 멈추던 문제를, 위치 계산을 고쳐 해결했습니다.",
    10: "글로는 어려운 증류 원리를 3D로 돌려 볼 수 있게 했습니다.",
    11: "체험이 한 번으로 끝나지 않게 '나의 도감'에 모으게 했습니다.",
    12: "사진 대신 병 그림을 직접 그렸고, 확인되지 않은 정보는 넣지 않았습니다.",
    13: "웹과 앱의 글 사전을 한 곳에서 내보내 같은 내용을 유지했습니다.",
    14: "AI 가 만든 코드는 규칙과 테스트, 직접 실행으로 확인해서 믿었습니다.",
}
NOTE_TOP = "시간이 넘으면 23 → 24 → 21번 순서로 뺍니다."


def set_note(prs, number, text):
    """노트 칸에 글을 넣습니다. 새로 만든 슬라이드는 노트 칸이 비어 있어, 첫 슬라이드의 노트 칸을 복사해 씁니다."""
    notes = prs.slides[number - 1].notes_slide
    if notes.notes_text_frame is None:
        body = next(sh for sh in prs.slides[0].notes_slide.placeholders if sh.placeholder_format.type == 2)  # BODY
        notes.shapes._spTree.append(copy.deepcopy(body._element))
    notes.notes_text_frame.text = text


def main():
    prs = Presentation(PPTX)
    spoken = {n for nums, *_ in SCRIPT for n in nums}
    for nums, name, sec, text in SCRIPT:
        for n in nums:
            tail = "" if len(nums) == 1 else f" (슬라이드 {nums[0]}·{nums[1]} 묶음)"
            set_note(prs, n, f"[{name} · {sec}초{tail}]" + chr(10) + text)
    for n in range(1, len(prs.slides) + 1):
        if n not in spoken:
            set_note(prs, n, f"(발표에서는 넘기는 장 — 6번에서 문제 제목만 말했습니다. 시간이 남으면 한 문장만:)"+chr(10)+f"{SKIPPED[n]}" if n != 2 else SKIPPED[n])
    prs.save(PPTX)

    total = sum(s for _, _, s, _ in SCRIPT)
    lines = ["# 발표 대본 (3분)", "", "탐라아라길 양조장 · 슬라이드 번호는 `tamra_portfolio(new3).pptx` 기준. 같은 내용이 PPT 발표자 노트에도 들어 있습니다.", "",
             "| 슬라이드 | 시간 | 대본 |", "|---|---|---|"]
    for nums, name, sec, text in SCRIPT:
        lines.append(f"| {'·'.join(map(str, nums))} {name} | {sec}초 | {text} |")
    lines += ["", f"합계 {total}초.", "", f"- {NOTE_TOP}", "- 2번, 7~14번은 말하지 않고 넘깁니다. 6번에서 문제 7가지의 제목만 한 줄로 말합니다."]
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("노트", len(prs.slides), "장 | 합계", total, "초 |", MD.name)


if __name__ == "__main__":
    main()
