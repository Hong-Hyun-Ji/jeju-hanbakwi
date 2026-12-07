"""관리자 AI(제안 → 확인 → 반영). docs/api.md 의 "AI 로 시키기" 약속을 지키는지 확인합니다.

AI 는 가짜(FakeGemini)로 바꿔 끼워, 정해 둔 JSON 을 답하게 합니다. 진짜 Gemini 는 부르지 않습니다.
"""

import json

import pytest

import main
from config import settings
from deps import get_admin_limiter
from services.gemini import GeminiError, GeminiUnavailable
from services.ratelimit import RateLimiter

TOKEN = "test-admin-token"
AUTH = {"Authorization": f"Bearer {TOKEN}"}
ASK = {"messages": [{"role": "user", "content": "시키는 말"}]}

NEW = {"name": "한라 오메기술", "brewery": "새 양조장", "type": "탁주", "abv": 6, "volume_ml": 750, "ingredients": ["차조"], "area": "제주시", "source": "관리자 입력"}


@pytest.fixture(autouse=True)
def admin_on(monkeypatch):
    monkeypatch.setattr(settings, "admin_token", TOKEN)
    limiter = RateLimiter(limit=100)
    main.app.dependency_overrides[get_admin_limiter] = lambda: limiter


def say(gemini, reply="알겠어요", actions=None):
    gemini.reply = json.dumps({"reply": reply, "actions": actions or []}, ensure_ascii=False)


def plan(client):
    return client.post("/admin/ai/plan", json=ASK, headers=AUTH)


def total(client):
    return client.get("/liquors").json()["total"]


# ---------- 비밀번호 · AI 오류 ----------
def test_ai_needs_the_admin_password(client):
    assert client.post("/admin/ai/plan", json=ASK).status_code == 401
    assert client.post("/admin/ai/apply", json={"actions": [{"op": "delete", "id": 1}]}).status_code == 401


def test_ai_errors_map_to_503_and_502(client, gemini):
    gemini.error = GeminiUnavailable("no key")
    assert plan(client).status_code == 503
    gemini.error = GeminiError("boom")
    assert plan(client).status_code == 502
    gemini.error = None
    gemini.reply = "이건 JSON 이 아니에요"
    assert plan(client).status_code == 502
    gemini.reply = json.dumps({"reply": "x", "actions": "문자열"})
    assert plan(client).status_code == 502


def test_plan_request_shape_is_checked(client):
    assert client.post("/admin/ai/plan", json={"messages": []}, headers=AUTH).status_code == 422
    body = {"messages": [{"role": "assistant", "content": "마지막이 assistant"}]}
    assert client.post("/admin/ai/plan", json=body, headers=AUTH).status_code == 422
    long = {"messages": [{"role": "user", "content": "가" * 1001}]}
    assert client.post("/admin/ai/plan", json=long, headers=AUTH).status_code == 422


# ---------- 제안 (DB 는 안 바뀜) ----------
def test_plan_create_shows_preview_without_touching_db(client, gemini):
    say(gemini, "추가할게요", [{"op": "create", "data": NEW}])
    body = plan(client).json()
    assert body["reply"] == "추가할게요"
    action = body["actions"][0]
    assert action["op"] == "create" and action["problem"] is None
    assert action["name"] == "한라 오메기술" and action["data"]["abv"] == 6
    assert total(client) == 5  # 제안만으로는 늘지 않음


def test_plan_sends_catalog_rules_and_json_mode_to_ai(client, gemini):
    say(gemini)
    client.post("/admin/ai/plan", json={"messages": [{"role": "user", "content": "첫 말"}, {"role": "assistant", "content": "되묻기"}, {"role": "user", "content": "답"}]}, headers=AUTH)
    call = gemini.calls[0]
    assert "테스트 고소리" in call["system"] and "지어내" in call["system"]  # 현재 도감 + 사실 지키기 규칙
    assert [m["content"] for m in call["messages"]] == ["첫 말", "되묻기", "답"]
    assert call["options"]["json_mode"] is True and call["options"]["max_tokens"] >= 3000


def test_plan_create_missing_required_is_a_problem(client, gemini):
    bad = {k: v for k, v in NEW.items() if k != "abv"}
    say(gemini, actions=[{"op": "create", "data": bad}, {"op": "create", "data": {**NEW, "abv": 99}}, {"op": "create"}])
    actions = plan(client).json()["actions"]
    assert [a["problem"] is not None and a["data"] is None for a in actions] == [True, True, True]
    assert "abv" in actions[0]["problem"]


def test_plan_update_merges_changes_and_keeps_code(client, gemini):
    before = client.get("/liquors/1").json()
    say(gemini, actions=[{"op": "update", "id": 1, "changes": {"area": "제주시 애월읍", "code": "hack", "image": "x.png", "id": 77}}])
    action = plan(client).json()["actions"][0]
    assert action["problem"] is None and action["name"] == before["name"]
    assert action["data"]["area"] == "제주시 애월읍" and action["data"]["name"] == before["name"]  # 안 바꾼 칸은 그대로
    assert action["data"]["code"] == before["code"] and action["data"]["image"] == before["image"]  # code · 사진은 못 바꿈
    assert action["changes"] == [{"field": "area", "before": before["area"], "after": "제주시 애월읍"}]
    assert client.get("/liquors/1").json()["area"] == before["area"]  # DB 그대로


def test_plan_update_problems(client, gemini):
    same = client.get("/liquors/1").json()["name"]
    say(gemini, actions=[
        {"op": "update", "id": 999, "changes": {"area": "x"}},          # 없는 번호
        {"op": "update", "id": 1, "changes": {"name": same}},           # 바뀌는 것 없음
        {"op": "update", "id": 1, "changes": {"abv": 500}},             # 규칙 위반
        {"op": "update", "id": 1},                                      # 바꿀 칸 없음
        {"op": "update", "id": "1", "changes": {"area": "x"}},          # id 가 숫자가 아님
    ])
    problems = [a["problem"] for a in plan(client).json()["actions"]]
    assert all(problems) and "없는 번호" in problems[0] and "바뀌는 것이 없어요" in problems[1] and "abv" in problems[2]


def test_plan_delete_checks_the_id(client, gemini):
    say(gemini, actions=[{"op": "delete", "id": 3}, {"op": "delete", "id": 999}])
    first, second = plan(client).json()["actions"]
    assert first["problem"] is None and first["id"] == 3 and first["name"] and first["data"] is None
    assert second["problem"] is not None
    assert total(client) == 5


def test_plan_reads_fenced_json_and_caps_actions(client, gemini):
    many = [{"op": "delete", "id": 1}] * 15
    gemini.reply = "```json\n" + json.dumps({"reply": "많아요", "actions": many}) + "\n```"
    body = plan(client).json()
    assert len(body["actions"]) == 10 and body["reply"] == "많아요"


def test_plan_with_no_actions_just_replies(client, gemini):
    say(gemini, "도수를 알려 주세요", [])
    assert plan(client).json() == {"reply": "도수를 알려 주세요", "actions": []}


# ---------- 반영 ----------
def test_apply_creates_updates_and_deletes(client):
    before = client.get("/liquors/2").json()
    body = {"actions": [
        {"op": "create", "data": NEW},
        {"op": "update", "id": 2, "data": {**NEW, "name": "AI 가 고친 이름", "code": before["code"]}},
        {"op": "delete", "id": 3},
    ]}
    results = client.post("/admin/ai/apply", json=body, headers=AUTH).json()["results"]
    assert [r["ok"] for r in results] == [True, True, True]
    assert results[0]["liquor"]["name"] == "한라 오메기술" and results[0]["id"] == results[0]["liquor"]["id"]
    assert client.get("/liquors/2").json()["name"] == "AI 가 고친 이름"
    assert client.get("/liquors/3").status_code == 404
    assert total(client) == 5  # +1 -1


def test_apply_one_failure_does_not_stop_the_rest(client):
    body = {"actions": [
        {"op": "delete", "id": 999},
        {"op": "create", "data": {**NEW, "code": "j01"}},   # 겹치는 code
        {"op": "create", "data": NEW},
    ]}
    results = client.post("/admin/ai/apply", json=body, headers=AUTH).json()["results"]
    assert [r["ok"] for r in results] == [False, False, True]
    assert results[0]["problem"] and results[1]["problem"] and results[0]["liquor"] is None
    assert total(client) == 6


def test_apply_checks_the_request_again(client):
    bad = {"actions": [{"op": "create", "data": {**NEW, "abv": 100}}]}
    assert client.post("/admin/ai/apply", json=bad, headers=AUTH).status_code == 422
    assert client.post("/admin/ai/apply", json={"actions": [{"op": "create"}]}, headers=AUTH).status_code == 422
    assert client.post("/admin/ai/apply", json={"actions": [{"op": "delete"}]}, headers=AUTH).status_code == 422
    assert client.post("/admin/ai/apply", json={"actions": []}, headers=AUTH).status_code == 422
    too_many = {"actions": [{"op": "delete", "id": 1}] * 11}
    assert client.post("/admin/ai/apply", json=too_many, headers=AUTH).status_code == 422
    assert total(client) == 5


def test_ai_changes_reach_the_chatbot_catalog(client, gemini):
    client.post("/admin/ai/apply", json={"actions": [{"op": "create", "data": {**NEW, "name": "AI 로 넣은 술"}}]}, headers=AUTH)
    gemini.reply = "ok"
    body = {"lang": "ko", "consent": "2026-12-04", "messages": [{"role": "user", "content": "추천"}]}
    assert client.post("/chat", json=body).status_code == 200
    assert "AI 로 넣은 술" in gemini.calls[-1]["system"]
