"""관리자 주소: 비밀번호 확인, 전통주 추가 · 고치기 · 지우기, AI 로 시키기(제안 → 확인 → 반영). 받아서 서비스에 넘기고 돌려주기만 합니다.

모든 주소는 deps.require_admin 으로 비밀번호를 먼저 확인합니다. (docs/api.md "관리자 주소")
"""

from fastapi import APIRouter, Depends, HTTPException, Response

from deps import get_gemini, require_admin
from repo import DuplicateCodeError, get_repo
from schemas import AdminAiApply, AdminAiPlan, AdminAiRequest, AdminAiResults, Liquor, LiquorInput
from services import liquor_admin, liquor_ai
from services.gemini import GeminiError, GeminiUnavailable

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


@router.post("/ai/plan", response_model=AdminAiPlan)
def ai_plan(body: AdminAiRequest, repo=Depends(get_repo), gemini=Depends(get_gemini)):
    """말을 AI 에 보내 "이렇게 바꾸자" 는 제안을 받습니다. DB 는 바뀌지 않습니다."""
    messages = [m.model_dump() for m in body.messages]
    try:
        return liquor_ai.plan(repo, gemini, messages)
    except GeminiUnavailable:
        raise HTTPException(status_code=503, detail="AI(Gemini) 키가 서버에 없어요.")
    except GeminiError:
        raise HTTPException(status_code=502, detail="AI 가 지금은 답하지 못했어요. 잠시 뒤에 다시 해 주세요.")
    except liquor_ai.AiBadAnswer:
        raise HTTPException(status_code=502, detail="AI 의 답을 알아보지 못했어요. 말을 바꿔 다시 해 주세요.")


@router.post("/ai/apply", response_model=AdminAiResults)
def ai_apply(body: AdminAiApply, repo=Depends(get_repo)):
    """관리자가 승인한 제안만 반영합니다. 항목마다 따로 실행하고 따로 알려 줍니다."""
    return {"results": liquor_ai.apply(repo, body.actions)}

