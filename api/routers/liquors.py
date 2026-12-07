"""제주 전통주 주소: 목록(종류 고르기 · 검색 · 커서로 이어 받기), 상세. 누구나 볼 수 있습니다.

데이터는 가상 샘플 40건입니다. (supabase/seed_liquors.sql)
"""

from fastapi import APIRouter, Depends, HTTPException, Query

from repo import get_repo
from schemas import Liquor, LiquorList, LiquorType

router = APIRouter(tags=["전통주"])


@router.get("/liquors", response_model=LiquorList)
def list_liquors(
    type: LiquorType | None = Query(default=None),
    q: str | None = Query(default=None, max_length=50),
    cursor: int | None = Query(default=None, ge=0),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    items, total, next_cursor = repo.list_liquors(type=type, cursor=cursor, size=size, q=q)
    return {"items": items, "total": total, "size": size, "next_cursor": next_cursor}


@router.get("/liquors/{liquor_id}", response_model=Liquor)
def get_liquor(liquor_id: int, repo=Depends(get_repo)):
    liquor = repo.get_liquor(liquor_id)
    if liquor is None:
        raise HTTPException(status_code=404, detail="전통주를 찾을 수 없습니다.")
    return liquor
