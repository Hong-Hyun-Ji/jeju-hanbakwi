"""주소(라우터)들이 함께 쓰는 "주입할 것"들. (의존성 주입)

FastAPI 의 Depends(...) 에 넣는 함수입니다. 주소는 "무엇이 필요한지"만 적고,
실제로 무엇을 줄지는 여기서 정합니다. 그래서 테스트에서는 가짜로 바꿔 끼울 수 있습니다.

  DB  → repo.get_repo
  AI  → get_gemini (챗봇)

앞으로 주소들이 함께 쓸 것이 생기면 여기에 함수를 더합니다.
"""

from functools import lru_cache

from services.gemini import GeminiClient
from services.ratelimit import RateLimiter


def get_gemini() -> GeminiClient:
    """AI → services.gemini.GeminiClient (테스트에서는 가짜로 바꿔 끼움)"""
    return GeminiClient()


@lru_cache
def get_chat_limiter() -> RateLimiter:
    """챗봇 호출 한도: 한 사람이 1분에 12번. 한 번만 만들어 계속 씁니다."""
    return RateLimiter(limit=12)
