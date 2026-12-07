"""Gemini(Google AI)에 글을 보내고 답을 받아 오는 곳. (어댑터)

바깥 서비스의 요청·응답 모양은 여기에서만 다룹니다. 챗봇 서비스(chat.py)는 "system 글과 대화를
주면 답 글이 온다" 는 것만 압니다. 새 패키지 없이 이미 쓰는 httpx 로 REST 를 직접 부릅니다.
키는 api/.env 의 GEMINI_API_KEY 에서만 읽습니다.
"""

import logging

import httpx

from config import settings

logger = logging.getLogger("uvicorn.error")  # Vercel 로그에 그대로 보이도록

ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


def _google_reason(response) -> str:
    """Google 오류 글에서 상태 이름과 설명(앞 150자)만 꺼냅니다. 키·요청 내용은 들어 있지 않습니다."""
    if response is None:
        return ""
    try:
        data = response.json()
        if isinstance(data, list) and data:  # Google 이 오류를 목록으로 줄 때도 있음
            data = data[0]
        error = data["error"]
        return f"{error.get('status', '')}: {str(error.get('message', ''))[:150]}"
    except Exception:  # 모양이 달라도 본문 앞부분은 남깁니다(Google 오류 글에는 키가 없음).
        return f"본문 {response.text[:200]!r}"


class GeminiUnavailable(Exception):
    """키가 없어서 AI 를 쓸 수 없음 → 주소는 503"""


class GeminiError(Exception):
    """AI 서비스가 응답하지 않거나 오류를 돌려줌 → 주소는 502"""


class GeminiClient:
    def __init__(self, api_key: str | None = None, model: str | None = None):
        self.api_key = settings.gemini_api_key if api_key is None else api_key
        self.model = model or settings.gemini_model

    def generate(self, system: str, messages: list[dict], *, json_mode: bool = False, max_tokens: int = 700) -> str:
        """messages 는 [{role: 'user'|'assistant', content}]. 답 글을 돌려줍니다.
        json_mode 면 AI 가 JSON 글만 내도록 하고(관리자 AI), 답이 길 수 있어 max_tokens 를 크게 씁니다."""
        if not self.api_key:
            raise GeminiUnavailable("GEMINI_API_KEY 가 없습니다.")
        body = {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [
                {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
                for m in messages
            ],
            # 사실을 지키는 챗봇이라 온도를 낮게, 답은 짧게(화면이 작음).
            "generationConfig": {"temperature": 0.2 if json_mode else 0.3, "maxOutputTokens": max_tokens},
        }
        if json_mode:
            body["generationConfig"]["responseMimeType"] = "application/json"
        if "2.5-flash" in self.model:
            body["generationConfig"]["thinkingConfig"] = {"thinkingBudget": 0}  # 생각 시간을 줄여 빠르게
        try:
            response = httpx.post(
                ENDPOINT.format(model=self.model),
                json=body,
                headers={"x-goog-api-key": self.api_key},
                timeout=25,
            )
            response.raise_for_status()
            parts = response.json()["candidates"][0]["content"]["parts"]
            text = "".join(p.get("text", "") for p in parts).strip()
        except (httpx.HTTPError, KeyError, IndexError, ValueError) as error:
            # 키가 주소에 섞이지 않는 헤더 방식이지만, 오류 글에 요청 내용을 싣지 않습니다.
            # 원인을 로그에서 찾을 수 있게 "예외 이름 + HTTP 상태 + 모델" 만 남깁니다(키·요청 내용은 제외).
            status = getattr(getattr(error, "response", None), "status_code", None)
            detail = f"{type(error).__name__} status={status} model={self.model}"
            # 키가 잘렸는지 알 수 있게 길이와 앞 3글자(형식 접두사)만 남깁니다. 키 값은 남기지 않습니다.
            detail += f" key_len={len(self.api_key)} key_head={self.api_key[:3]}"
            reason = _google_reason(getattr(error, "response", None))
            if reason:
                detail += f" reason={reason}"
            logger.warning("Gemini 호출 실패: %s", detail)
            raise GeminiError(detail) from error
        if not text:
            raise GeminiError("empty")
        return text
