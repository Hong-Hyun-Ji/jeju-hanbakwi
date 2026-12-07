"""관리자 주소: 비밀번호 확인, 전통주 추가 · 고치기 · 지우기. 받아서 서비스에 넘기고 돌려주기만 합니다.

모든 주소는 deps.require_admin 으로 비밀번호를 먼저 확인합니다. (docs/api.md "관리자 주소")
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from deps import require_admin
from repo import DuplicateCodeError, get_repo
from schemas import Liquor, LiquorInput
from services import liquor_admin

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(require_admin)])

DUPLICATE = "이미 있는 code 예요. 다른 code 를 쓰거나 비워 주세요."
NOT_FOUND = "전통주를 찾을 수 없습니다."


@router.get("/check")
def check():
    return {"ok": True}


@router.post("/liquors", response_model=Liquor, status_code=201)
def create_liquor(body: LiquorInput, repo=Depends(get_repo)):
    try:
        return liquor_admin.create(repo, body)
    except DuplicateCodeError:
        raise HTTPException(status_code=409, detail=DUPLICATE)


@router.put("/liquors/{liquor_id}", response_model=Liquor)
def update_liquor(liquor_id: int, body: LiquorInput, repo=Depends(get_repo)):
    try:
        return liquor_admin.update(repo, liquor_id, body)
    except liquor_admin.LiquorNotFound:
        raise HTTPException(status_code=404, detail=NOT_FOUND)
    except DuplicateCodeError:
        raise HTTPException(status_code=409, detail=DUPLICATE)


@router.delete("/liquors/{liquor_id}", status_code=204)
def delete_liquor(liquor_id: int, repo=Depends(get_repo)):
    try:
        liquor_admin.delete(repo, liquor_id)
    except liquor_admin.LiquorNotFound:
        raise HTTPException(status_code=404, detail=NOT_FOUND)
    return Response(status_code=204)
