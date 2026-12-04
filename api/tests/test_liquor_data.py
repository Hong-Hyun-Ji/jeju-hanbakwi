"""전통주 원본 데이터(supabase/jeju_liquors.json) 검사: 20가지 모두 영어 · 중국어 번역이 빠짐없이 있는지."""

import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "supabase" / "jeju_liquors.json"
FIELDS = ("name", "brewery", "area", "tasting_note", "pairing")


def load():
    return json.loads(DATA.read_text(encoding="utf-8"))


def test_every_liquor_has_en_and_zh_with_all_fields():
    for item in load():
        assert set(item["i18n"]) == {"en", "zh"}, item["code"]
        for lang, text in item["i18n"].items():
            for field in FIELDS:
                assert text[field].strip(), f"{item['code']} {lang}.{field} 가 비어 있습니다"


def test_translations_do_not_leave_korean_in_text():
    # 영어 · 중국어 칸에 한글이 남아 있으면 번역이 빠진 것입니다. 예외는 아래 한 곳뿐입니다.
    allowed = {("j09", "zh", "tasting_note")}  # 식품명인 이름을 한자로 확정할 수 없어 "Kim Hee-sook(김희숙)" 으로 병기
    for item in load():
        for lang, text in item["i18n"].items():
            for field in FIELDS:
                if (item["code"], lang, field) in allowed:
                    continue
                assert not any("가" <= ch <= "힣" for ch in text[field]), f"{item['code']} {lang}.{field} 에 한글이 남음"


def test_translated_numbers_match_korean_original():
    # 도수 · 연도 · 호수 같은 숫자는 번역해도 그대로여야 합니다 (한국어 설명에 나온 숫자가 번역에도 있어야 함).
    import re

    for item in load():
        nums = set(re.findall(r"\d+(?:\.\d+)?", item["tasting_note"]))
        for lang, text in item["i18n"].items():
            found = set(re.findall(r"\d+(?:\.\d+)?", text["tasting_note"]))
            assert nums <= found, f"{item['code']} {lang}: 한국어에만 있는 숫자 {nums - found}"
