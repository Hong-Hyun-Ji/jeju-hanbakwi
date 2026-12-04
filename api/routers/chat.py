"""챗봇 주소: POST /chat. 받아서 서비스에 넘기고 결과를 돌려주기만 합니다."""

from fastapi import APIRouter, Depends, HTTPException, Request

from config import CONSENT_VERSION
from deps import get_chat_limiter, get_gemini
from repo import get_repo
from schemas import ChatReply, ChatRequest
from services import chat as chat_service
from services.gemini import GeminiError, GeminiUnavailable

router = APIRouter(tags=["챗봇"])


@router.post("/chat", response_model=ChatReply)
def chat(body: ChatRequest, request: Request, repo=Depends(get_repo), gemini=Depends(get_gemini), limiter=Depends(get_chat_limiter)):
    # 동의 없이는 AI 를 부르지 않습니다. (글이 외부 AI 로 넘어가기 때문)
    if body.consent != CONSENT_VERSION:
        raise HTTPException(status_code=403, detail="개인정보 수집 · 이용 동의가 필요해요.")
    # 배포 서버(Vercel) 뒤에서는 진짜 접속자 주소가 x-forwarded-for 첫 칸에 있습니다.
    forwarded = request.headers.get("x-forwarded-for", "")
    who = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    if not limiter.allow(who):
        raise HTTPException(status_code=429, detail="질문이 너무 빨라요. 잠시 뒤에 다시 물어봐 주세요.")
    messages = [m.model_dump() for m in body.messages]
    try:
        reply = chat_service.answer(repo, gemini, messages, body.lang)
    except GeminiUnavailable:
        raise HTTPException(status_code=503, detail="챗봇이 아직 준비되지 않았어요.")
    except GeminiError:
        raise HTTPException(status_code=502, detail="지금은 답을 가져오지 못했어요. 잠시 뒤에 다시 시도해 주세요.")
    return {"reply": reply}
