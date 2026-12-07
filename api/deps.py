"""주소(라우터)들이 함께 쓰는 "주입할 것"들. (의존성 주입)

FastAPI 의 Depends(...) 에 넣는 함수입니다. 주소는 "무엇이 필요한지"만 적고,
실제로 무엇을 줄지는 여기서 정합니다. 그래서 테스트에서는 가짜로 바꿔 끼울 수 있습니다.

  DB  → repo.get_repo
  AI  → get_gemini (챗봇)
  관리자 → require_admin (비밀번호 확인)

앞으로 주소들이 함께 쓸 것이 생기면 여기에 함수를 더합니다.
"""

import secrets
from functools import lru_cache

from fastapi import Depends, HTTPException, Request

from config import settings
from services.gemini import GeminiClient
from services.ratelimit import RateLimiter


def get_gemini() -> GeminiClient:
    """AI → services.gemini.GeminiClient (테스트에서는 가짜로 바꿔 끼움)"""
    return GeminiClient()


@lru_cache
def get_chat_limiter() -> RateLimiter:
    """챗봇 호출 한도: 한 사람이 1분에 12번. 한 번만 만들어 계속 씁니다."""
    return RateLimiter(limit=12)


@lru_cache
def get_admin_limiter() -> RateLimiter:
    """관리자 비밀번호를 틀리는 횟수 한도: 한 사람이 1분에 10번. 알아맞히기 공격을 늦춥니다."""
    return RateLimiter(limit=10)


def client_id(request: Request) -> str:
    """요청한 사람을 가리는 값. 배포 서버(Vercel) 뒤에서는 진짜 접속자 주소가 x-forwarded-for 첫 칸에 있습니다."""
    forwarded = request.headers.get("x-forwarded-for", "")
    return forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")


def require_admin(request: Request, limiter: RateLimiter = Depends(get_admin_limiter)) -> None:
    """관리자 주소 앞에서 비밀번호(Authorization: Bearer ...)를 확인합니다."""
    if not settings.admin_token:
        raise HTTPException(status_code=503, detail="관리자 기능이 꺼져 있어요. 서버에 ADMIN_TOKEN 을 설정해 주세요.")
    header = request.headers.get("authorization", "")
    given = header[7:] if header.lower().startswith("bearer ") else ""
    # 글자 수로 시간 차이가 나지 않게 compare_digest 로 비교합니다.
    if not secrets.compare_digest(given.encode(), settings.admin_token.encode()):
        if not limiter.allow(client_id(request)):
            raise HTTPException(status_code=429, detail="비밀번호를 너무 많이 틀렸어요. 잠시 뒤에 다시 해 주세요.")
        raise HTTPException(status_code=401, detail="관리자 비밀번호가 맞지 않아요.")
