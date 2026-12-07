"""환경변수(.env)를 한 곳에서 읽습니다.

비밀 값은 코드에 적지 않고 api/.env 파일에 둡니다. (.env 는 git 에 올라가지 않습니다)
처음에는 .env.example 을 .env 로 복사해서 값을 채우세요.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 어디서 실행하든 api/.env 를 읽도록 이 파일 위치를 기준으로 찾습니다.
load_dotenv(Path(__file__).parent / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


class Settings:
    # Vercel 이 배포 서버에 넣어 주는 값으로 "운영 중인지" 알아냅니다. 로컬에는 없습니다.
    is_production = bool(os.getenv("VERCEL"))

    # Supabase (DB)
    supabase_url = _env("SUPABASE_URL").rstrip("/")
    supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    # Gemini (챗봇). 키가 없으면 /chat 은 503 으로 답합니다.
    gemini_api_key = _env("GEMINI_API_KEY")
    gemini_model = _env("GEMINI_MODEL", "gemini-3.5-flash-lite")

    # 관리자 비밀번호(전통주 도감 고치기). 비어 있으면 /admin 주소는 꺼져 있습니다(503). 길고 추측하기 어려운 값으로 정하세요.
    admin_token = _env("ADMIN_TOKEN")

    # 이 서버를 불러도 되는 화면 주소들(쉼표로 구분). 배포한 웹·앱 주소를 여기에 추가합니다.
    allowed_origins = [o.strip() for o in _env("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]


# 챗봇 이용 동의의 기준 버전 = 개인정보 처리방침 시행일. 방침을 고치면 웹 · 앱의 같은 상수와 함께 올립니다.
CONSENT_VERSION = "2026-12-04"

settings = Settings()
