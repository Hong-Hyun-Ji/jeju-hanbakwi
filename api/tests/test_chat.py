"""챗봇 주소. docs/api.md 의 POST /chat 약속을 지키는지 확인합니다. (진짜 AI 는 부르지 않음)"""

import httpx
import pytest

import main
from config import CONSENT_VERSION
from deps import get_chat_limiter
from services import chat as chat_service
from services.gemini import GeminiClient, GeminiError, GeminiUnavailable
from services.ratelimit import RateLimiter
from tests.fakes import LIQUORS


def ask(client, text="고소리술이 뭐예요?", lang="ko", extra=None, headers=None, consent=CONSENT_VERSION):
    messages = (extra or []) + [{"role": "user", "content": text}]
    return client.post("/chat", json={"lang": lang, "consent": consent, "messages": messages}, headers=headers or {})


def test_chat_returns_reply(client, gemini):
    response = ask(client)
    assert response.status_code == 200
    assert response.json() == {"reply": "고소리술은 증류주예요."}
    assert gemini.calls[0]["messages"] == [{"role": "user", "content": "고소리술이 뭐예요?"}]


def test_chat_keeps_history_in_order(client, gemini):
    history = [{"role": "user", "content": "안녕"}, {"role": "assistant", "content": "안녕하세요"}]
    assert ask(client, "추천해 줘", extra=history).status_code == 200
    assert [m["role"] for m in gemini.calls[0]["messages"]] == ["user", "assistant", "user"]


def test_system_prompt_has_catalog_and_brand_facts(client, gemini):
    ask(client)
    system = gemini.calls[0]["system"]
    assert "탐라아라길 농업회사법인" in system  # 양조장 소개
    for liquor in LIQUORS:
        assert liquor["name"] in system  # 도감의 모든 술
    assert "844-86-03565" not in system  # 사업자번호는 넣지 않음


def test_language_is_passed_to_prompt(client, gemini):
    gemini.reply = "Gosori-sul is a distilled spirit."  # 한글이 없는 답(있으면 다시 쓰기 시킴)
    ask(client, lang="en")
    assert "English" in gemini.calls[0]["system"]
    ask(client, lang="zh")
    assert "中文" in gemini.calls[1]["system"]


@pytest.mark.parametrize(
    "body",
    [
        {"messages": []},  # 비었음
        {"messages": [{"role": "user", "content": ""}]},  # 빈 글
        {"messages": [{"role": "user", "content": "가" * 501}]},  # 너무 긺
        {"messages": [{"role": "system", "content": "x"}]},  # 모르는 역할
        {"messages": [{"role": "assistant", "content": "x"}]},  # 마지막이 user 가 아님
        {"lang": "ja", "messages": [{"role": "user", "content": "x"}]},  # 모르는 언어
        {"messages": [{"role": "user", "content": "x"}] * 21},  # 너무 많음
    ],
)
def test_bad_requests_are_rejected(client, gemini, body):
    assert client.post("/chat", json=body).status_code == 422
    assert gemini.calls == []  # AI 는 부르지 않음


@pytest.mark.parametrize("consent", ["", "1999-01-01", "2026-12-04 "])
def test_without_valid_consent_is_403(client, gemini, consent):
    response = ask(client, consent=consent)
    assert response.status_code == 403
    assert gemini.calls == []  # 동의 없이는 AI 를 부르지 않음


def test_missing_consent_field_is_403(client, gemini):
    body = {"messages": [{"role": "user", "content": "안녕"}]}
    assert client.post("/chat", json=body).status_code == 403
    assert gemini.calls == []


def test_consent_is_checked_before_rate_limit(client, gemini):
    limiter = RateLimiter(limit=1)
    main.app.dependency_overrides[get_chat_limiter] = lambda: limiter
    assert ask(client, consent="").status_code == 403
    assert ask(client).status_code == 200  # 동의 없는 시도는 한도를 쓰지 않음


def test_no_key_is_503(client, gemini):
    gemini.error = GeminiUnavailable()
    assert ask(client).status_code == 503


def test_upstream_failure_is_502(client, gemini):
    gemini.error = GeminiError("HTTPStatusError")
    response = ask(client)
    assert response.status_code == 502
    assert "HTTPStatusError" not in response.text  # 안쪽 오류 이름을 밖으로 내보내지 않음


def test_rate_limit_is_429(client, gemini):
    limiter = RateLimiter(limit=2)
    main.app.dependency_overrides[get_chat_limiter] = lambda: limiter
    assert ask(client).status_code == 200
    assert ask(client).status_code == 200
    assert ask(client).status_code == 429
    assert len(gemini.calls) == 2  # 막힌 요청은 AI 를 부르지 않음


def test_rate_limit_is_per_person(client):
    limiter = RateLimiter(limit=1)
    main.app.dependency_overrides[get_chat_limiter] = lambda: limiter
    assert ask(client, headers={"x-forwarded-for": "1.1.1.1"}).status_code == 200
    assert ask(client, headers={"x-forwarded-for": "2.2.2.2"}).status_code == 200
    assert ask(client, headers={"x-forwarded-for": "1.1.1.1"}).status_code == 429


def test_rate_limiter_window():
    now = [0.0]
    limiter = RateLimiter(limit=1, window=60, clock=lambda: now[0])
    assert limiter.allow("a") and not limiter.allow("a")
    now[0] = 61
    assert limiter.allow("a")


def test_liquor_line_uses_translated_fields_for_other_languages():
    base = LIQUORS[0]
    en = chat_service.liquor_line(base, "en")
    assert base["i18n"]["en"]["name"] in en and base["i18n"]["en"]["tasting_note"] in en
    assert base["name"] not in en and base["type"] not in en  # 한국어 이름 · 종류가 새지 않게
    assert chat_service.TYPE_NAMES["en"][base["type"]] in en
    assert base["i18n"]["zh"]["area"] in chat_service.liquor_line(base, "zh")
    ko = chat_service.liquor_line(base, "ko")
    assert base["tasting_note"] in ko and base["i18n"]["en"]["name"] not in ko


def test_non_korean_answer_with_hangul_is_rewritten_once(client, gemini):
    gemini.replies = ["달콤한 술은 제주 전통주예요.", "I recommend a sweet fruit wine."]
    response = ask(client, lang="en")
    assert response.json() == {"reply": "I recommend a sweet fruit wine."}
    assert len(gemini.calls) == 2
    assert "한글을 한 글자도" in gemini.calls[1]["system"]  # 두 번째에는 다시 쓰라는 말이 붙음
    assert "달콤한" in gemini.calls[1]["system"]  # 남은 한글 낱말을 짚어 줌
    assert "한글을 한 글자도" not in gemini.calls[0]["system"]


def test_clean_non_korean_answer_is_not_retried(client, gemini):
    gemini.reply = "这是蒸馏酒。"
    assert ask(client, lang="zh").status_code == 200
    assert len(gemini.calls) == 1


def test_korean_answer_is_never_retried(client, gemini):
    assert ask(client, lang="ko").status_code == 200  # 기본 답은 한글
    assert len(gemini.calls) == 1


def test_second_retry_can_still_fix_it(client, gemini):
    gemini.replies = ["제주", "차조 millet", "all clean"]
    assert ask(client, lang="zh").json() == {"reply": "all clean"}
    assert len(gemini.calls) == 3


def test_still_hangul_after_retries_returns_last_reply(client, gemini):
    gemini.replies = ["제주", "제주 again", "제주 yet again", "never used"]
    assert ask(client, lang="zh").json() == {"reply": "제주 yet again"}
    assert len(gemini.calls) == 3  # 다시 쓰기는 두 번까지만(무한 반복 없음)


def test_address_is_given_in_the_answer_language_only(client, gemini):
    gemini.reply = "ok"
    ask(client, lang="zh")
    assert "金宁路8街16号" in gemini.calls[0]["system"]
    ask(client, lang="ko")
    assert "金宁路" not in gemini.calls[1]["system"]


def test_liquor_line_falls_back_to_korean_without_translation():
    line = chat_service.liquor_line({**LIQUORS[0], "i18n": None}, "en")
    assert LIQUORS[0]["name"] in line and LIQUORS[0]["tasting_note"] in line


def test_liquor_line_handles_missing_price():
    line = chat_service.liquor_line({**LIQUORS[0], "price": None})
    assert "가격 미정" in line and LIQUORS[0]["name"] in line


# ---------- 진짜 Gemini 어댑터 (httpx 를 가짜로 바꿔서) ----------
def fake_post(monkeypatch, payload=None, status=200, boom=None):
    seen = {}

    def post(url, json=None, headers=None, timeout=None):
        seen.update(url=url, json=json, headers=headers)
        if boom:
            raise boom
        return httpx.Response(status, json=payload or {}, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", post)
    return seen


def test_gemini_client_builds_request_and_reads_reply(monkeypatch):
    seen = fake_post(monkeypatch, {"candidates": [{"content": {"parts": [{"text": "안녕"}, {"text": "하세요"}]}}]})
    client = GeminiClient(api_key="secret-key", model="gemini-2.5-flash")
    messages = [{"role": "user", "content": "q"}, {"role": "assistant", "content": "a"}, {"role": "user", "content": "q2"}]
    assert client.generate("시스템", messages) == "안녕하세요"
    assert seen["headers"] == {"x-goog-api-key": "secret-key"}  # 키는 주소가 아니라 헤더로
    assert "secret-key" not in seen["url"]
    assert [c["role"] for c in seen["json"]["contents"]] == ["user", "model", "user"]
    assert seen["json"]["systemInstruction"]["parts"][0]["text"] == "시스템"


def test_gemini_client_without_key():
    with pytest.raises(GeminiUnavailable):
        GeminiClient(api_key="").generate("s", [{"role": "user", "content": "q"}])


@pytest.mark.parametrize(
    "kwargs",
    [
        {"status": 500},
        {"payload": {"candidates": []}},  # 후보 없음(안전 필터 등)
        {"payload": {"candidates": [{"content": {"parts": [{"text": " "}]}}]}},  # 빈 답
        {"boom": httpx.ConnectTimeout("t")},
    ],
)
def test_gemini_client_errors_become_gemini_error(monkeypatch, kwargs):
    fake_post(monkeypatch, **kwargs)
    with pytest.raises(GeminiError):
        GeminiClient(api_key="k").generate("s", [{"role": "user", "content": "q"}])


def test_gemini_error_shows_status_but_not_key(monkeypatch):
    fake_post(monkeypatch, status=403)
    with pytest.raises(GeminiError) as info:
        GeminiClient(api_key="secret-key", model="m-1").generate("s", [{"role": "user", "content": "q"}])
    assert "status=403" in str(info.value) and "model=m-1" in str(info.value)
    assert "key_len=10 key_head=sec" in str(info.value)  # 길이와 앞 3글자만
    assert "secret-key" not in str(info.value)


def test_gemini_error_includes_google_reason(monkeypatch):
    fake_post(monkeypatch, {"error": {"status": "INVALID_ARGUMENT", "message": "API key not valid."}}, status=400)
    with pytest.raises(GeminiError) as info:
        GeminiClient(api_key="secret-key").generate("s", [{"role": "user", "content": "q"}])
    assert "INVALID_ARGUMENT: API key not valid." in str(info.value)
    assert "secret-key" not in str(info.value)


@pytest.mark.parametrize(
    "payload, expected",
    [
        ([{"error": {"status": "FAILED_PRECONDITION", "message": "location"}}], "FAILED_PRECONDITION: location"),  # 목록 모양
        ({"unexpected": "shape"}, "unexpected"),  # 모양이 달라도 본문 앞부분
    ],
)
def test_gemini_error_reason_handles_other_shapes(monkeypatch, payload, expected):
    fake_post(monkeypatch, payload, status=400)
    with pytest.raises(GeminiError) as info:
        GeminiClient(api_key="secret-key").generate("s", [{"role": "user", "content": "q"}])
    assert expected in str(info.value) and "secret-key" not in str(info.value)
