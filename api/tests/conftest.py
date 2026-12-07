import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# api 폴더를 import 경로에 넣어 `import main` 이 되게 합니다.
sys.path.insert(0, str(Path(__file__).parent.parent))

import main  # noqa: E402
from config import settings  # noqa: E402
from deps import get_chat_limiter, get_gemini  # noqa: E402
from repo import get_repo  # noqa: E402
from services.ratelimit import RateLimiter  # noqa: E402
from tests.fakes import FakeRepo  # noqa: E402


@pytest.fixture(autouse=True)
def no_real_keys(monkeypatch):
    """테스트는 진짜 Supabase 를 부르지 않습니다. (PC 에 키가 있어도 비웁니다)"""
    monkeypatch.setattr(settings, "supabase_url", "")
    monkeypatch.setattr(settings, "supabase_service_role_key", "")
    monkeypatch.setattr(settings, "gemini_api_key", "")


@pytest.fixture
def repo():
    return FakeRepo()


class FakeGemini:
    """진짜 AI 대신 받은 것을 기억하고 정해진 답을 돌려줍니다."""

    def __init__(self):
        self.calls = []
        self.reply = "고소리술은 증류주예요."
        self.error = None
        self.replies = []  # 값이 있으면 부를 때마다 차례로 하나씩 돌려줌

    def generate(self, system, messages, **options):
        self.calls.append({"system": system, "messages": messages, "options": options})
        if self.error:
            raise self.error
        return self.replies.pop(0) if self.replies else self.reply


@pytest.fixture
def gemini():
    return FakeGemini()


@pytest.fixture
def client(repo, gemini):
    main.app.dependency_overrides[get_repo] = lambda: repo
    main.app.dependency_overrides[get_gemini] = lambda: gemini
    limiter = RateLimiter(limit=1000)  # 다른 테스트와 한도를 나누지 않게 새로 만듭니다.
    main.app.dependency_overrides[get_chat_limiter] = lambda: limiter
    yield TestClient(main.app)
    main.app.dependency_overrides.clear()
