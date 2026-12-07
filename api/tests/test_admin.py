"""관리자 주소와 도감 검색. docs/api.md 의 "관리자 주소" · /liquors?q= 약속을 지키는지 확인합니다."""

import pytest

import main
from config import settings
from deps import get_admin_limiter
from services.ratelimit import RateLimiter

TOKEN = "test-admin-token"
AUTH = {"Authorization": f"Bearer {TOKEN}"}

NEW = {
    "name": "새 술", "brewery": "새 양조장", "type": "탁주", "abv": 6, "volume_ml": 750,
    "ingredients": ["쌀", " ", "누룩"], "area": "제주시", "price": None, "source": "출처",
}


@pytest.fixture(autouse=True)
def admin_on(monkeypatch):
    monkeypatch.setattr(settings, "admin_token", TOKEN)
    limiter = RateLimiter(limit=3)  # 틀림 한도를 작게 해서 429 도 확인
    main.app.dependency_overrides[get_admin_limiter] = lambda: limiter


# ---------- 검색 ----------
def test_search_by_name(client):
    body = client.get("/liquors", params={"q": "고소리"}).json()
    assert [x["name"] for x in body["items"]] == ["테스트 고소리"] and body["total"] == 1


def test_search_matches_other_fields(client):
    assert client.get("/liquors", params={"q": "빙떡"}).json()["total"] == 5  # 어울리는 음식
    assert client.get("/liquors", params={"q": "구좌읍"}).json()["total"] == 5  # 지역


def test_search_finds_english_and_chinese_translations(client):
    assert client.get("/liquors", params={"q": "omegi"}).json()["total"] == 1  # 1번 술의 영어 이름(대소문자 무시)
    assert client.get("/liquors", params={"q": "gujwa"}).json()["total"] == 1  # 영어 지역 이름


def test_search_with_type_needs_both(client):
    body = client.get("/liquors", params={"q": "테스트", "type": "증류주"}).json()
    assert body["total"] == 2


def test_search_no_result_and_blank(client):
    assert client.get("/liquors", params={"q": "없는술"}).json()["total"] == 0
    assert client.get("/liquors", params={"q": "  "}).json()["total"] == 5  # 빈 검색어는 전체


def test_search_too_long_is_rejected(client):
    assert client.get("/liquors", params={"q": "가" * 51}).status_code == 422


def test_search_pattern_strips_filter_syntax():
    from repo import search_pattern

    assert search_pattern("a,b)c%d_e*f\\g") == "a b c d e f g"
    assert len(search_pattern("가" * 80)) == 50


# ---------- 비밀번호 ----------
def test_admin_disabled_without_token(client, monkeypatch):
    monkeypatch.setattr(settings, "admin_token", "")
    assert client.get("/admin/check", headers=AUTH).status_code == 503


def test_admin_rejects_missing_and_wrong_password(client):
    assert client.get("/admin/check").status_code == 401
    assert client.get("/admin/check", headers={"Authorization": "Bearer nope"}).status_code == 401
    assert client.get("/admin/check", headers={"Authorization": TOKEN}).status_code == 401  # Bearer 없음


def test_admin_check_ok(client):
    assert client.get("/admin/check", headers=AUTH).json() == {"ok": True}


def test_wrong_password_is_limited(client):
    wrong = {"Authorization": "Bearer nope"}
    assert [client.get("/admin/check", headers=wrong).status_code for _ in range(4)] == [401, 401, 401, 429]
    assert client.get("/admin/check", headers=AUTH).status_code == 200  # 맞는 비밀번호는 막지 않음


def test_every_admin_write_needs_password(client):
    assert client.post("/admin/liquors", json=NEW).status_code == 401
    assert client.put("/admin/liquors/1", json=NEW).status_code == 401
    assert client.delete("/admin/liquors/1").status_code == 401


# ---------- 추가 · 고치기 · 지우기 ----------
def test_create_liquor(client):
    response = client.post("/admin/liquors", json=NEW, headers=AUTH)
    assert response.status_code == 201
    made = response.json()
    assert made["id"] == 6 and made["name"] == "새 술"
    assert made["code"].startswith("x")  # code 를 비우면 서버가 만듦
    assert made["ingredients"] == ["쌀", "누룩"]  # 빈 재료는 버림
    assert client.get("/liquors/6").json()["name"] == "새 술"
    assert client.get("/liquors").json()["total"] == 6


def test_create_duplicate_code_is_409(client):
    assert client.post("/admin/liquors", json={**NEW, "code": "j01"}, headers=AUTH).status_code == 409


@pytest.mark.parametrize(
    "bad",
    [{"name": ""}, {"brewery": ""}, {"type": "맥주"}, {"abv": 0}, {"abv": 61}, {"volume_ml": 0}, {"price": -1}],
)
def test_create_bad_input_is_422(client, bad):
    assert client.post("/admin/liquors", json={**NEW, **bad}, headers=AUTH).status_code == 422


def test_create_with_half_translation_is_422(client):
    one = {"name": "n", "brewery": "b", "area": "a", "tasting_note": "t", "pairing": "p"}
    assert client.post("/admin/liquors", json={**NEW, "i18n": {"en": one}}, headers=AUTH).status_code == 422
    full = {"i18n": {"en": one, "zh": one}}
    assert client.post("/admin/liquors", json={**NEW, **full}, headers=AUTH).status_code == 201


def test_update_liquor_keeps_code_when_blank(client):
    before = client.get("/liquors/1").json()
    response = client.put("/admin/liquors/1", json={**NEW, "name": "바뀐 술", "price": 9000}, headers=AUTH)
    assert response.status_code == 200
    after = response.json()
    assert after["name"] == "바뀐 술" and after["price"] == 9000
    assert after["code"] == before["code"] and after["id"] == 1
    assert client.get("/liquors/1").json()["name"] == "바뀐 술"


def test_update_to_other_code_is_409_and_missing_is_404(client):
    assert client.put("/admin/liquors/1", json={**NEW, "code": "j02"}, headers=AUTH).status_code == 409
    assert client.put("/admin/liquors/999", json=NEW, headers=AUTH).status_code == 404


def test_delete_liquor(client):
    assert client.delete("/admin/liquors/3", headers=AUTH).status_code == 204
    assert client.get("/liquors/3").status_code == 404
    assert client.get("/liquors").json()["total"] == 4
    assert client.delete("/admin/liquors/3", headers=AUTH).status_code == 404


def test_edits_reach_the_chatbot_catalog(client, gemini):
    client.put("/admin/liquors/1", json={**NEW, "name": "관리자가 고친 이름"}, headers=AUTH)
    body = {"lang": "ko", "consent": "2026-12-04", "messages": [{"role": "user", "content": "추천해 줘"}]}
    assert client.post("/chat", json=body).status_code == 200
    assert "관리자가 고친 이름" in gemini.calls[0]["system"]
