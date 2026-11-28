"""기업 주제 세 가지의 샘플 기능이 하는 일.

  coast   트윈쉽스(관광)       — 해안 명소와 포구를 "섬을 한 바퀴 도는 순서"로 줄 세워 미리 보기
  global  함께공(외국인)       — 외국인에게 보여 줄 제주 소개(영어 · 일본어 · 중국어)
  local   탐라아라길(로컬상품) — 전통주 · 제철 특산품 · 양조장

DB 를 부르지 않는 순수한 계산만 둡니다. DB 에서 받은 목록은 주소(routers/topics.py) 쪽에서 넘겨줍니다.
글과 샘플 자료는 data/topic_global.json, data/topic_local.json 에 있습니다. 내 주제로 바꿀 때는 그 두 파일부터 고치세요.
"""

import json
import re
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from math import atan2, cos, degrees, radians
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"

TOPICS = [
    {"id": "coast", "company": "트윈쉽스", "field": "관광",
     "question": "여행자가 제주 해안 명소와 포구를 가기 전에 미리 보고 즐기게 하려면?",
     "title": "미리 보는 제주 해안",
     "summary": "해안 명소와 포구를 섬을 한 바퀴 도는 순서로 넘겨 보며, 사진과 지도로 먼저 다녀옵니다."},
    {"id": "global", "company": "함께공", "field": "외국인",
     "question": "한국 여행을 준비하는 외국인이 제주도에 가 보고 싶게 하려면?",
     "title": "Discover Jeju",
     "summary": "영어 · 일본어 · 중국어로 제주를 소개하고, 세 가지 질문으로 취향에 맞는 곳을 골라 줍니다."},
    {"id": "local", "company": "탐라아라길", "field": "로컬상품",
     "question": "양조장과 전통주, 제주 특산품을 사람들이 더 알고, 찾고, 경험하게 하려면?",
     "title": "제주 술 · 특산품 도감",
     "summary": "이번 달 제철 특산품, 전통주 이야기, 양조장 위치를 한 화면에서 봅니다."},
]


@lru_cache
def load_data(name: str) -> dict:
    """data 폴더의 json 을 한 번만 읽어 둡니다."""
    return json.loads((DATA_DIR / name).read_text(encoding="utf-8"))


# ---------- coast: 해안 한 바퀴 ----------
ISLAND_CENTER = (33.38, 126.55)   # 제주도 가운데(한라산 부근). 여기서 본 방향으로 해안을 나눕니다.

# 북쪽(제주공항 쪽)에서 시작해 시계 방향으로 한 바퀴. start 는 그 구간이 시작하는 방위각(북 = 0도, 동 = 90도)입니다.
COAST_SECTIONS = [
    {"id": "north", "label": "북쪽 해안", "start": 315},
    {"id": "east", "label": "동쪽 해안", "start": 45},
    {"id": "south", "label": "남쪽 해안", "start": 135},
    {"id": "west", "label": "서쪽 해안", "start": 225},
]
COAST_KINDS = ["포구 · 항", "해변", "해안 명소"]

# "모슬포항 방어거리"는 맞고 "항몽유적지"는 아니게: 항 뒤가 끝이거나 빈칸일 때만 항구로 봅니다.
PORT_WORDS = re.compile(r"포구|등대|항($|\s)")
BEACH_WORDS = re.compile(r"해수욕장|해변")


def bearing(lat: float, lng: float) -> float:
    """섬 가운데에서 그 곳을 바라본 방위각(0 이상 360 미만). 북 0 · 동 90 · 남 180 · 서 270."""
    center_lat, center_lng = ISLAND_CENTER
    north = lat - center_lat
    # 경도 1도는 위도 1도보다 짧습니다(제주에서는 약 0.83배). 맞춰 주지 않으면 방향이 동서로 쏠립니다.
    east = (lng - center_lng) * cos(radians(center_lat))
    return degrees(atan2(east, north)) % 360


def round_order(lat: float, lng: float) -> float:
    """한 바퀴에서의 차례. 북쪽 구간의 시작(315도)을 0 으로 두고 시계 방향으로 커집니다."""
    return (bearing(lat, lng) - COAST_SECTIONS[0]["start"]) % 360


def coast_section(lat: float, lng: float) -> str:
    """네 구간 가운데 어디인지. 구간은 90도씩입니다."""
    return COAST_SECTIONS[int(round_order(lat, lng) // 90)]["id"]


def coast_kind(title: str) -> str:
    if PORT_WORDS.search(title):
        return "포구 · 항"
    if BEACH_WORDS.search(title):
        return "해변"
    return "해안 명소"


def coast_tour(spots: list[dict]) -> dict:
    """바다 테마의 여행지를 받아 한 바퀴 순서로 줄 세웁니다. 위치가 없는 곳은 뺍니다."""
    located = [s for s in spots if s.get("lat") is not None and s.get("lng") is not None]
    located.sort(key=lambda s: (round_order(s["lat"], s["lng"]), s["id"]))
    items = [{**s, "kind": coast_kind(s["title"]), "section": coast_section(s["lat"], s["lng"])} for s in located]
    sections = [
        {"id": section["id"], "label": section["label"], "count": sum(1 for s in items if s["section"] == section["id"])}
        for section in COAST_SECTIONS
    ]
    return {"sections": sections, "kinds": COAST_KINDS, "items": items}


# ---------- global: 외국인용 소개 ----------
DEFAULT_LANG = "en"


def global_pick_titles() -> list[str]:
    """소개에 쓰는 여행지의 우리말 이름. 주소 쪽이 이 이름으로 DB 에서 사진 · 번호를 찾아 옵니다."""
    return [pick["title"] for pick in load_data("topic_global.json")["picks"]]


def global_guide(lang: str, spots: list[dict]) -> dict:
    """고른 말(lang)로 된 소개 한 벌. 모르는 말이면 영어로 돌려줍니다.

    spots 는 DB 에서 찾은 여행지입니다. 이름이 같은 곳을 짝지어 붙이고, 없으면 spot 은 None 입니다(글만 보여 줌).
    """
    data = load_data("topic_global.json")
    if lang not in data["text"]:
        lang = DEFAULT_LANG
    by_title = {spot["title"]: spot for spot in spots}
    text = data["text"][lang]
    return {
        "lang": lang,
        "langs": data["langs"],
        "labels": text["labels"],
        "hero": text["hero"],
        "reasons": text["reasons"],
        "tips": text["tips"],
        "themes": {theme: names[lang] for theme, names in data["themes"].items()},
        "picks": [
            {"theme": pick["theme"], "name": pick["name"][lang], "blurb": pick["blurb"][lang],
             "spot": by_title.get(pick["title"])}
            for pick in data["picks"]
        ],
        "quiz": [
            {"id": question["id"], "text": question["text"][lang],
             "options": [{"theme": option["theme"], "label": option["label"][lang]} for option in question["options"]]}
            for question in data["quiz"]
        ],
    }


# ---------- local: 술 · 특산품 ----------
KST = timezone(timedelta(hours=9))


def this_month() -> int:
    """한국 시각으로 지금 몇 월인지. (서버는 다른 나라 시각으로 돌 수 있습니다)"""
    return datetime.now(KST).month


def local_guide(month: int) -> dict:
    """month 월 기준의 도감. 제철인 특산품이 앞에 옵니다(같으면 파일에 적힌 순서)."""
    data = load_data("topic_local.json")
    products = [{**product, "in_season": month in product["months"]} for product in data["products"]]
    products.sort(key=lambda product: not product["in_season"])   # sort 는 같은 값의 순서를 지켜 줍니다
    return {"month": month, "notice": data["notice"], "drinks": data["drinks"],
            "products": products, "breweries": data["breweries"]}
