"""기업 주제 샘플 기능 — 해안 한 바퀴(coast), 외국인용 소개(global), 술 · 특산품(local)."""

from services import topics
from services.topics import bearing, coast_kind, coast_section, coast_tour, global_guide, load_data, local_guide


# ---------- 주제 목록 ----------
def test_topics_lists_three_company_topics(client):
    body = client.get("/topics").json()
    assert [t["id"] for t in body] == ["coast", "global", "local"]
    assert [t["company"] for t in body] == ["트윈쉽스", "함께공", "탐라아라길"]
    assert all(t["question"].endswith("?") and t["title"] and t["summary"] for t in body)


# ---------- coast: 순수한 계산 ----------
def test_bearing_points_north_east_south_west():
    lat, lng = topics.ISLAND_CENTER
    assert round(bearing(lat + 0.1, lng)) == 0
    assert round(bearing(lat, lng + 0.1)) == 90
    assert round(bearing(lat - 0.1, lng)) == 180
    assert round(bearing(lat, lng - 0.1)) == 270


def test_coast_section_of_well_known_places():
    assert coast_section(33.498, 126.453) == "north"    # 이호테우해수욕장
    assert coast_section(33.4581, 126.9426) == "east"   # 성산일출봉
    assert coast_section(33.2448, 126.5718) == "south"  # 정방폭포
    assert coast_section(33.394, 126.2397) == "west"    # 협재해수욕장


def test_coast_kind_from_name():
    assert coast_kind("모슬포항 방어거리") == "포구 · 항"
    assert coast_kind("성산포항") == "포구 · 항"
    assert coast_kind("대평포구") == "포구 · 항"
    assert coast_kind("함덕해수욕장") == "해변"
    assert coast_kind("월정리해변") == "해변"
    assert coast_kind("용머리해안") == "해안 명소"
    assert coast_kind("항몽유적지") == "해안 명소"       # 이름에 '항'이 있어도 항구가 아님


def test_coast_tour_goes_clockwise_from_the_north_and_skips_unlocated():
    spots = [
        {"id": 1, "title": "서쪽", "lat": 33.394, "lng": 126.2397},
        {"id": 2, "title": "남쪽", "lat": 33.2448, "lng": 126.5718},
        {"id": 3, "title": "위치 없음", "lat": None, "lng": None},
        {"id": 4, "title": "동쪽", "lat": 33.4581, "lng": 126.9426},
        {"id": 5, "title": "북쪽", "lat": 33.498, "lng": 126.453},
    ]
    tour = coast_tour(spots)
    assert [s["title"] for s in tour["items"]] == ["북쪽", "동쪽", "남쪽", "서쪽"]
    assert [(s["id"], s["count"]) for s in tour["sections"]] == [("north", 1), ("east", 1), ("south", 1), ("west", 1)]
    assert "kind" not in spots[0]            # 받은 목록은 건드리지 않음


# ---------- coast: 주소 ----------
def test_coast_address_returns_sea_spots_in_round_order(client, repo):
    body = client.get("/topics/coast").json()
    titles = [s["title"] for s in body["items"]]
    sea_outdoor = [s for s in repo.spots if "바다" in s["theme_tags"] and not s["indoor"]]
    assert len(titles) == len(sea_outdoor) > 10
    assert sum(s["count"] for s in body["sections"]) == len(titles)
    assert "아쿠아플라넷 제주" not in titles                       # 실내는 빠짐
    # 구간이 북 → 동 → 남 → 서 순서로만 바뀝니다(되돌아가지 않음).
    order = ["north", "east", "south", "west"]
    indexes = [order.index(s["section"]) for s in body["items"]]
    assert indexes == sorted(indexes)
    port = next(s for s in body["items"] if s["title"] == "모슬포항 방어거리")
    assert port["kind"] == "포구 · 항"
    assert body["items"][0]["image_url"].startswith("http")        # 사진 주소가 완성되어 나감
    assert body["kinds"] == ["포구 · 항", "해변", "해안 명소"]


def test_coast_address_hides_hidden_spots(client, repo):
    repo.update_spot(1, {"hidden": True})                          # 성산일출봉
    titles = [s["title"] for s in client.get("/topics/coast").json()["items"]]
    assert "성산일출봉" not in titles


# ---------- global ----------
def test_global_data_has_every_language_everywhere():
    data = load_data("topic_global.json")
    codes = [lang["code"] for lang in data["langs"]]
    assert codes == ["en", "ja", "zh"] and set(data["text"]) == set(codes)
    label_keys = set(data["text"]["en"]["labels"])
    for code in codes:
        text = data["text"][code]
        assert set(text["labels"]) == label_keys
        assert len(text["reasons"]) == 4 and len(text["tips"]) == 6
        assert all(pick["name"][code] and pick["blurb"][code] for pick in data["picks"])
        assert all(names[code] for names in data["themes"].values())
        assert all(q["text"][code] and all(o["label"][code] for o in q["options"]) for q in data["quiz"])
    # 퀴즈가 고르는 테마마다 보여 줄 곳이 한 곳은 있어야 합니다.
    pick_themes = {pick["theme"] for pick in data["picks"]}
    quiz_themes = {o["theme"] for q in data["quiz"] for o in q["options"]}
    assert quiz_themes <= pick_themes <= set(data["themes"])


def test_global_guide_pairs_picks_with_db_spots():
    guide = global_guide("ja", [{"id": 7, "title": "우도"}])
    assert guide["lang"] == "ja" and guide["hero"]["title"]
    udo = next(pick for pick in guide["picks"] if pick["name"] == "牛島")
    assert udo["spot"] == {"id": 7, "title": "우도"}
    assert all(pick["spot"] is None for pick in guide["picks"] if pick is not udo)
    assert guide["themes"]["바다"] == "海"


def test_global_guide_falls_back_to_english():
    assert global_guide("xx", [])["lang"] == "en"


def test_global_address(client):
    body = client.get("/topics/global", params={"lang": "zh"}).json()
    assert body["lang"] == "zh" and [lang["code"] for lang in body["langs"]] == ["en", "ja", "zh"]
    assert len(body["picks"]) == 10 and all(pick["spot"] for pick in body["picks"])   # 샘플 DB 에 모두 있는 곳
    assert body["picks"][0]["spot"]["image_url"].startswith("http")
    assert len(body["quiz"]) == 3 and all(len(q["options"]) == 3 for q in body["quiz"])
    assert client.get("/topics/global").json()["lang"] == "en"
    assert client.get("/topics/global", params={"lang": "ko"}).json()["lang"] == "en"


def test_global_address_drops_hidden_spot_but_keeps_the_text(client, repo):
    repo.update_spot(5, {"hidden": True})                          # 우도
    picks = client.get("/topics/global").json()["picks"]
    udo = next(pick for pick in picks if pick["name"] == "Udo Island")
    assert udo["spot"] is None and udo["blurb"]


# ---------- local ----------
def test_local_data_is_consistent():
    data = load_data("topic_local.json")
    drink_names = {drink["name"] for drink in data["drinks"]}
    for group in ("drinks", "products", "breweries"):
        ids = [row["id"] for row in data[group]]
        assert len(ids) == len(set(ids))
    assert all(product["months"] and set(product["months"]) <= set(range(1, 13)) for product in data["products"])
    assert all(set(brewery["drinks"]) <= drink_names for brewery in data["breweries"])     # 도감에 없는 술을 가리키지 않음
    assert all(33.1 < b["lat"] < 33.6 and 126.1 < b["lng"] < 127.0 for b in data["breweries"])   # 제주 안
    assert "19세" in data["notice"]


def test_local_guide_puts_in_season_products_first():
    guide = local_guide(5)
    in_season = [product["name"] for product in guide["products"] if product["in_season"]]
    assert {"고사리", "녹차 (햇차)", "자리돔", "흑돼지"} <= set(in_season)
    assert "방어" not in in_season
    flags = [product["in_season"] for product in guide["products"]]
    assert flags == sorted(flags, reverse=True)                    # 제철이 앞에
    assert guide["month"] == 5


def test_local_address(client, monkeypatch):
    monkeypatch.setattr(topics, "this_month", lambda: 12)
    body = client.get("/topics/local").json()
    assert body["month"] == 12
    assert next(p for p in body["products"] if p["name"] == "방어")["in_season"] is True
    assert len(body["drinks"]) == 6 and len(body["breweries"]) == 6
    assert client.get("/topics/local", params={"month": 7}).json()["month"] == 7
    assert client.get("/topics/local", params={"month": 13}).status_code == 422
