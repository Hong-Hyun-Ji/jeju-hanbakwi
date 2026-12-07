"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


# ---------- 제주 전통주 (my-jeju 주제) ----------
# 정해진 네 가지 말고는 받지 않으려고 Literal 을 씁니다. (다른 값이면 FastAPI 가 422 로 돌려보냄)
LiquorType = Literal["탁주", "약주", "증류주", "과실주"]


class LiquorText(BaseModel):
    """술 이름 · 설명의 한 언어 번역. 다섯 칸이 모두 있어야 합니다. (도수 · 용량 · 가격 · 출처는 번역하지 않음)"""

    name: str
    brewery: str
    area: str
    tasting_note: str
    pairing: str


class LiquorI18n(BaseModel):
    en: LiquorText
    zh: LiquorText


class Liquor(BaseModel):
    id: int
    code: str
    name: str
    brewery: str
    type: LiquorType
    abv: float                 # 도수(%)
    volume_ml: int
    ingredients: list[str] = []
    area: str = ""
    price: int | None = None   # 원. 확인한 출처가 없으면 None
    tasting_note: str = ""
    pairing: str = ""
    image: str | None = None   # brewery/public 안의 그림 경로
    is_sample: bool = True
    source: str = ""           # 사실 정보를 확인한 출처 이름
    source_url: str | None = None
    i18n: LiquorI18n | None = None  # 영어 · 중국어 번역. 없으면 None 이라 화면은 한국어로 대신 보여 줌


class LiquorInput(BaseModel):
    """관리자가 술을 추가하거나 고칠 때 보내는 모양. (id 는 DB 가 정함)"""

    code: str | None = Field(default=None, max_length=40)  # 비우면 서버가 만듭니다
    name: str = Field(min_length=1, max_length=80)
    brewery: str = Field(min_length=1, max_length=80)
    type: LiquorType
    abv: float = Field(gt=0, le=60)
    volume_ml: int = Field(ge=1, le=20000)
    ingredients: list[str] = Field(default=[], max_length=20)
    area: str = Field(default="", max_length=80)
    price: int | None = Field(default=None, ge=0)
    tasting_note: str = Field(default="", max_length=500)
    pairing: str = Field(default="", max_length=200)
    image: str | None = Field(default=None, max_length=200)
    is_sample: bool = False
    source: str = Field(default="", max_length=200)
    source_url: str | None = Field(default=None, max_length=500)
    i18n: LiquorI18n | None = None

    @field_validator("source_url")
    @classmethod
    def source_url_is_web_address(cls, value):
        """javascript: 같은 주소가 링크로 실행되지 않게 http · https 만 받습니다. (비우는 것은 허용)"""
        if value and not re.match(r"^https?://", value, re.IGNORECASE):
            raise ValueError("출처 주소는 http:// 또는 https:// 로 시작해야 합니다.")
        return value or None

    @field_validator("image")
    @classmethod
    def image_is_path_or_web_address(cls, value):
        """그림은 사이트 안 경로(/로 시작, //는 안 됨)나 http · https 주소만 받습니다."""
        if value and not (re.match(r"^/(?!/)", value) or re.match(r"^https?://", value, re.IGNORECASE)):
            raise ValueError("그림 경로는 / 로 시작하거나 http(s):// 주소여야 합니다.")
        return value or None


class LiquorList(BaseModel):
    items: list[Liquor]
    total: int
    size: int
    next_cursor: int | None = None  # 더 있으면 마지막 술의 id, 끝이면 None


# ---------- 관리자: AI 로 시키기 (제안 → 확인 → 반영) ----------
AI_MAX_ACTIONS = 10  # 한 번에 바꿀 수 있는 개수의 한도(AI 가 잘못 알아들었을 때 피해를 줄임)


class AdminAiMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1000)


class AdminAiRequest(BaseModel):
    messages: list[AdminAiMessage] = Field(min_length=1, max_length=10)

    def model_post_init(self, _):
        if self.messages[-1].role != "user":
            raise ValueError("마지막 messages 는 user 여야 합니다.")


class AiChange(BaseModel):
    field: str
    before: object = None
    after: object = None


class AiActionOut(BaseModel):
    op: Literal["create", "update", "delete"]
    id: int | None = None
    name: str = ""
    data: LiquorInput | None = None  # problem 이 있으면 None (승인할 수 없음)
    changes: list[AiChange] = []
    problem: str | None = None


class AdminAiPlan(BaseModel):
    reply: str
    actions: list[AiActionOut]


class AiApplyAction(BaseModel):
    op: Literal["create", "update", "delete"]
    id: int | None = None
    data: LiquorInput | None = None

    @model_validator(mode="after")
    def need_fields(self):
        if self.op in ("create", "update") and self.data is None:
            raise ValueError("create · update 에는 data 가 필요합니다.")
        if self.op in ("update", "delete") and self.id is None:
            raise ValueError("update · delete 에는 id 가 필요합니다.")
        return self


class AdminAiApply(BaseModel):
    actions: list[AiApplyAction] = Field(min_length=1, max_length=AI_MAX_ACTIONS)


class AiResult(BaseModel):
    op: Literal["create", "update", "delete"]
    id: int | None = None
    ok: bool
    problem: str | None = None
    liquor: Liquor | None = None


class AdminAiResults(BaseModel):
    results: list[AiResult]


# ---------- 챗봇 ----------
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=500)


class ChatRequest(BaseModel):
    lang: Literal["ko", "en", "zh"] = "ko"
    # 사용자가 동의한 개인정보 처리방침 버전. 맞는지는 routers/chat.py 가 확인합니다(없으면 403).
    consent: str = ""
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)

    def model_post_init(self, _):
        # AI 가 답할 차례이므로 마지막 글은 사용자의 질문이어야 합니다.
        if self.messages[-1].role != "user":
            raise ValueError("마지막 messages 는 user 여야 합니다.")


class ChatReply(BaseModel):
    reply: str
