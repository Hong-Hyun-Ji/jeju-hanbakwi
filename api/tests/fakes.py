"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""

from repo import DuplicateCodeError


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


def make_liquor(liquor_id: int, name: str, type: str, abv: float, price: int | None) -> dict:
    """필드는 schemas.Liquor 와 같습니다."""
    return {
        "id": liquor_id,
        "code": f"j{liquor_id:02d}",
        "name": name,
        "brewery": "테스트 양조장",
        "type": type,
        "abv": abv,
        "volume_ml": 375,
        "ingredients": ["쌀", "누룩"],
        "area": "제주시 구좌읍",
        "price": price,
        "tasting_note": f"{name} 맛 설명입니다.",
        "pairing": "빙떡",
        "image": f"/bottles/j{liquor_id:02d}.svg",
        "is_sample": False,
        "source": "테스트 출처",
        "source_url": "https://example.com/liquor",
        "i18n": None,  # 번역이 없는 술. 아래에서 1번 술에만 번역을 붙입니다.
    }


# 테스트 안에 직접 적은 전통주 5건
LIQUORS = [
    make_liquor(1, "테스트 오메기술", "약주", 13, 18000),
    make_liquor(2, "테스트 고소리", "증류주", 40, 35000),
    make_liquor(3, "테스트 막걸리", "탁주", 6, 5000),
    make_liquor(4, "테스트 한라봉 와인", "과실주", 11, None),  # 가격을 확인하지 못한 술
    make_liquor(5, "테스트 메밀소주", "증류주", 25, 28000),
]

# 1번 술에만 번역이 있고 나머지는 None — 화면이 한국어로 대신 보여 주는 경우를 함께 확인하려고
LIQUORS[0]["i18n"] = {
    lang: {
        "name": f"Test Omegi-sul ({lang})",
        "brewery": f"Test Brewery ({lang})",
        "area": f"Gujwa-eup ({lang})",
        "tasting_note": f"Tasting note ({lang}).",
        "pairing": f"Bingtteok ({lang})",
    }
    for lang in ("en", "zh")
}



class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.liquors = [dict(liquor) for liquor in LIQUORS]

    def list_liquors(self, type=None, cursor=None, size=20, q=None):
        found = [x for x in self.liquors if type is None or x["type"] == type]
        word = (q or "").strip().lower()
        if word:  # 이름 · 양조장 · 지역 · 맛 · 음식에 글자가 들어 있는 것 (대소문자 무시)
            fields = ("name", "brewery", "area", "tasting_note", "pairing")

            def texts(x):  # 한국어 칸 + 영어 · 중국어 번역의 이름 · 양조장 · 지역
                found_texts = [x[f] or "" for f in fields]
                for lang in ("en", "zh"):
                    tr = (x.get("i18n") or {}).get(lang) or {}
                    found_texts += [tr.get(f, "") for f in ("name", "brewery", "area")]
                return found_texts

            found = [x for x in found if any(word in text.lower() for text in texts(x))]
        rest = [x for x in found if cursor is None or x["id"] > cursor]
        items = rest[:size]
        return items, len(found), (items[-1]["id"] if len(rest) > size else None)

    def get_liquor(self, liquor_id):
        return next((x for x in self.liquors if x["id"] == liquor_id), None)

    def create_liquor(self, data):
        if any(x["code"] == data["code"] for x in self.liquors):
            raise DuplicateCodeError(data["code"])
        row = {**data, "id": max((x["id"] for x in self.liquors), default=0) + 1}
        self.liquors.append(row)
        return row

    def update_liquor(self, liquor_id, data):
        row = self.get_liquor(liquor_id)
        if row is None:
            return None
        if "code" in data and any(x["code"] == data["code"] and x["id"] != liquor_id for x in self.liquors):
            raise DuplicateCodeError(data["code"])
        row.update(data)
        return row

    def delete_liquor(self, liquor_id):
        row = self.get_liquor(liquor_id)
        if row is None:
            return False
        self.liquors.remove(row)
        return True

    def list_spots(self, page=1, size=20):
        start = (page - 1) * size
        return self.spots[start : start + size], len(self.spots)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)
