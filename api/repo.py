"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_liquors(type, cursor, size, q) → (목록, 전체 개수, 다음 커서 또는 None)   cursor 보다 id 가 큰 것부터 size 개
  get_liquor(liquor_id) → 하나 또는 None
  create_liquor(data) → 만든 것 (code 가 겹치면 DuplicateCodeError)
  update_liquor(liquor_id, data) → 고친 것 또는 None
  delete_liquor(liquor_id) → 지웠으면 True, 없으면 False
"""

import re
from datetime import datetime, timezone
from functools import lru_cache

from postgrest.exceptions import APIError
from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class DuplicateCodeError(Exception):
    """이미 있는 code 로 술을 만들려 할 때."""


def search_pattern(q: str) -> str:
    """검색어를 Supabase 의 or(...) 조건에 안전하게 넣을 모양으로 바꿉니다.
    쉼표 · 괄호 · % · _ · * · 역슬래시는 조건 문법이나 와일드카드라서 빈칸으로 바꿉니다."""
    return re.sub(r"[,()%_*\\]", " ", q).strip()[:50]


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20):
        """관광지를 id 순서로 쪽을 나눠 돌려줍니다. → (목록, 전체 개수)"""
        query = self.db.table("spots").select("*", count="exact")
        start = (page - 1) * size
        result = query.order("id").range(start, start + size - 1).execute()
        return result.data, result.count or 0

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 제주 전통주 (my-jeju 주제) ----------
    def list_liquors(self, type=None, cursor=None, size=20, q=None):
        """전통주를 id 순서로 돌려줍니다. type 이 있으면 그 종류만, q 가 있으면 글에서 찾은 것만.
        커서 방식: cursor(앞 쪽 마지막 id) 보다 큰 것부터 size 개. → (목록, 조건에 맞는 전체 개수, 다음 커서 또는 None)"""

        def filtered(query):
            if type:
                query = query.eq("type", type)
            word = search_pattern(q or "")
            if word:
                # 한국어 칸과 영어 · 중국어 번역(i18n)의 이름 · 양조장 · 지역에서 찾습니다. (영어로 검색해도 나오게)
                fields = ["name", "brewery", "area", "tasting_note", "pairing"]
                fields += [f"i18n->{lang}->>{f}" for lang in ("en", "zh") for f in ("name", "brewery", "area")]
                query = query.or_(",".join(f"{f}.ilike.%{word}%" for f in fields))
            return query

        # 전체 개수는 커서와 무관해야 하므로 따로 셉니다.
        total = filtered(self.db.table("liquors").select("id", count="exact")).limit(1).execute().count or 0
        query = filtered(self.db.table("liquors").select("*"))
        if cursor is not None:
            query = query.gt("id", cursor)
        # 하나 더 받아 보면 "다음 쪽이 있는지" 를 알 수 있습니다.
        rows = query.order("id").limit(size + 1).execute().data
        items = rows[:size]
        return items, total, (items[-1]["id"] if len(rows) > size else None)

    def get_liquor(self, liquor_id: int):
        result = self.db.table("liquors").select("*").eq("id", liquor_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 관리자: 전통주 추가 · 고치기 · 지우기 ----------
    def create_liquor(self, data: dict):
        try:
            result = self.db.table("liquors").insert(data).execute()
        except APIError as error:
            if error.code == "23505":  # unique 위반 = code 가 겹침
                raise DuplicateCodeError(data.get("code")) from error
            raise
        return result.data[0]

    def update_liquor(self, liquor_id: int, data: dict):
        data = {**data, "updated_at": datetime.now(timezone.utc).isoformat()}
        try:
            result = self.db.table("liquors").update(data).eq("id", liquor_id).execute()
        except APIError as error:
            if error.code == "23505":
                raise DuplicateCodeError(data.get("code")) from error
            raise
        return result.data[0] if result.data else None

    def delete_liquor(self, liquor_id: int) -> bool:
        result = self.db.table("liquors").delete().eq("id", liquor_id).execute()
        return bool(result.data)


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
