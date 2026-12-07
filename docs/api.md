# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs` (배포 서버에서는 보안을 위해 `/docs` · `/redoc` · `/openapi.json` 을 닫아 둡니다)
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Liquor (제주 전통주 — `my-jeju` 브랜치에서 더함)

```json
{
  "id": 8,
  "code": "j08",
  "name": "고소리술",
  "brewery": "제주샘영농조합법인",
  "type": "증류주",
  "abv": 40,
  "volume_ml": 375,
  "ingredients": ["쌀", "차조", "누룩"],
  "area": "제주시 애월읍",
  "price": 35000,
  "tasting_note": "오메기술을 소줏고리(고소리)로 내린 증류주입니다. …",
  "pairing": "돔베고기",
  "image": "/bottles/j08.svg",
  "is_sample": false,
  "source": "더술닷컴",
  "source_url": "https://thesool.com/front/find/M000000082/view.do?productId=PR00000573",
  "i18n": {
    "en": { "name": "Gosori-sul", "brewery": "Jeju Saem Agricultural Association Corp.", "area": "Aewol-eup, Jeju City", "tasting_note": "A distilled spirit made by …", "pairing": "Dombe-gogi (sliced boiled pork)" },
    "zh": { "name": "古所里酒", "brewery": "…", "area": "济州市 涯月邑", "tasting_note": "…", "pairing": "…" }
  }
}
```

- 실제로 제주에서 빚는 술입니다. 이름 · 양조장 · 도수 · 용량 · 원료 같은 **사실 정보**만 공개 자료에서 옮기고, `tasting_note` · `pairing` 은 우리 말로 새로 썼습니다.
- `source` · `source_url`: 사실 정보를 확인한 출처. 화면에 함께 보여 줍니다. 관리자가 보낼 때 `source_url` 은 `http://` · `https://` 로 시작해야 하고(아니면 422), `image` 는 `/` 로 시작하는 경로이거나 `http(s)://` 주소여야 합니다.
- `price` 는 원이고, **확인한 출처가 없으면 `null`** 입니다. 값이 있어도 조사한 때의 참고 가격입니다.
- `type`: 탁주 · 약주 · 증류주 · 과실주. 법적으로 기타주류 · 리큐르인 술은 가장 가까운 종류에 넣었습니다.
- `abv` 는 도수(%)입니다.
- `image` 는 양조장 페이지(`brewery/`, 포트 3001)의 `public/` 안 경로입니다. 제품 사진은 저작권이 있어 쓰지 않고, 종류별 병 모양에 이름 · 도수만 적은 **직접 그린 그림**을 씁니다.
- `is_sample` 이 `true` 면 가상의 연습용 데이터입니다(예전 샘플 s01~s40 은 지웠습니다).
- `i18n`: 영어(`en`) · 중국어 간체(`zh`) 번역. 각각 `name` · `brewery` · `area` · `tasting_note` · `pairing` 다섯 칸이 모두 있습니다. **번역이 아직 없는 술은 `null`** 이라, 화면은 `null` 이거나 칸이 비어 있으면 한국어 값으로 대신 보여 줍니다. 도수 · 용량 · 가격 · 출처는 언어와 상관없어 번역하지 않습니다.
- 번역은 AI 가 쓴 초안이라 사람의 검수가 필요합니다. 고유명사(양조장 · 상품 이름)는 뜻풀이보다 발음 표기를 앞세우고, 사이트 글 사전(`brewery/src/lib/dict`)의 용어를 따릅니다.
- 데이터 원본은 `supabase/jeju_liquors.json` 하나입니다. `python supabase/build_liquors.py` 로 `seed_liquors.sql` 과 술병 그림을 함께 만듭니다.

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/liquors` | - | 제주 전통주 목록 (실제 제주 술, 사실 정보 + 출처) |
| GET | `/liquors/{id}` | - | 전통주 하나 (없으면 404) |
| GET · POST · PUT · DELETE | `/admin/...` | 관리자 | 관리자 확인, 전통주 추가 · 고치기 · 지우기, AI 로 시키기(제안 → 확인 → 반영) |
| POST | `/chat` | - | 전통주 · 탐라아라길 안내 챗봇 "아라" |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `page` | `1` | 쪽 번호(1부터) |
| `size` | `20` | 한 쪽 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20 }
```

### GET /liquors

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `type` | `증류주` | 종류 하나 (탁주 · 약주 · 증류주 · 과실주, 그 밖의 값은 `422`) |
| `q` | `땅콩` | 검색어. 이름 · 양조장 · 지역 · 맛 설명 · 어울리는 음식과, 영어 · 중국어 번역의 이름 · 양조장 · 지역에서 찾음(대소문자 무시, 50자까지). `type` 과 함께 쓰면 둘 다 맞는 것만 |
| `cursor` | `44` | 이어 받기 표. 앞 응답의 `next_cursor` 를 그대로 넣으면 그 **다음**부터 줌(처음 받을 때는 생략) |
| `size` | `20` | 한 번에 받을 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Liquor, ... ], "total": 20, "size": 20, "next_cursor": 44 }
```

- 커서 방식입니다. `id` 순서로 `cursor` 보다 큰 것부터 `size` 개를 주고, 더 있으면 `next_cursor`(마지막 술의 `id`), 끝이면 `null` 입니다.
- 받는 사이에 술이 추가 · 삭제돼도 건너뛰거나 겹치지 않습니다. (쪽 번호 방식은 밀림)
- `total` 은 `type` · `q` 에 맞는 전체 개수이고 `cursor` 와 무관합니다.
- `cursor` 는 0 이상의 정수입니다. 음수나 글자는 `422`.

### 관리자 주소 (`/admin/...`)

전통주 도감을 직접 고치는 주소입니다. **관리자 비밀번호**(`ADMIN_TOKEN`, `api/.env`)를 요청 머리글에 넣어야 합니다. 화면(웹 `/admin`)이 사용자에게 비밀번호를 받아 매번 보냅니다.

```
Authorization: Bearer <관리자 비밀번호>
```

| 상황 | 응답 |
|---|---|
| 서버에 `ADMIN_TOKEN` 이 없음 | `503` — 관리자 기능이 꺼져 있음 |
| 머리글이 없거나 비밀번호가 다름 | `401` |
| 1분에 10번이 넘게 틀림 | `429` |

| 방법 | 주소 | 설명 |
|---|---|---|
| GET | `/admin/check` | 비밀번호가 맞는지 확인 → `{ "ok": true }` |
| POST | `/admin/liquors` | 술 추가 → `201` + Liquor |
| PUT | `/admin/liquors/{id}` | 술 고치기(보낸 값으로 통째로 바꿈) → Liquor, 없으면 `404` |
| DELETE | `/admin/liquors/{id}` | 술 지우기 → `204`, 없으면 `404` |

`POST` · `PUT` 의 요청(LiquorInput):

```json
{
  "code": "x01",
  "name": "한라 오메기술", "brewery": "탐라아라길 양조장", "type": "탁주",
  "abv": 6.0, "volume_ml": 750, "ingredients": ["차조", "누룩"],
  "area": "제주시 구좌읍", "price": null,
  "tasting_note": "", "pairing": "", "image": null,
  "is_sample": false, "source": "출처 이름", "source_url": "https://...",
  "i18n": null
}
```

- `code` 는 비워 두면 서버가 만듭니다. 이미 있는 `code` 면 `409`.
- `name` · `brewery` 는 비어 있으면 안 되고, `type` 은 네 가지 중 하나, `abv` 는 0 초과 60 이하, `volume_ml` 은 1 이상, `price` 는 0 이상이거나 `null`. 어긋나면 `422`.
- `i18n` 은 `null` 이거나 `en` · `zh` 둘 다 다섯 칸이 채워져 있어야 합니다.
- 고친 내용은 `GET /liquors` 와 챗봇이 바로 따라갑니다. (원본 `supabase/jeju_liquors.json` 은 바뀌지 않으므로, DB 를 다시 채우면 관리자 화면에서 고친 내용은 사라집니다.)

#### AI 로 시키기 (제안 → 확인 → 반영)

관리자가 말로 "○○ 술 추가해 줘", "번역 비어 있는 술 채워 줘" 하면 Gemini 가 **할 일을 제안**하고, 관리자가 **눈으로 확인해 승인한 것만** DB 에 반영합니다. AI 는 DB 를 직접 만지지 못합니다. (Gemini 키는 서버 `GEMINI_API_KEY` 에만 있습니다.)

| 메서드 | 주소 | 하는 일 |
|---|---|---|
| POST | `/admin/ai/plan` | 말을 AI 에 보내 제안을 받음. **DB 는 바뀌지 않음.** |
| POST | `/admin/ai/apply` | 승인한 제안만 반영 |

`POST /admin/ai/plan` 요청: `{ "messages": [{ "role": "user", "content": "..." }, ...] }` (1~10개, 한 개 1000자까지, 마지막은 `user`. 앞선 AI 답을 함께 보내면 이어서 말할 수 있음)

응답:

```json
{
  "reply": "AI 가 관리자에게 하는 말(모자란 정보를 되묻기도 함)",
  "actions": [
    { "op": "create", "id": null, "name": "한라 오메기술", "data": LiquorInput, "changes": [], "problem": null },
    { "op": "update", "id": 44, "name": "오메기술", "data": LiquorInput, "changes": [{ "field": "area", "before": "제주시", "after": "제주시 애월읍" }], "problem": null },
    { "op": "delete", "id": 45, "name": "옛 술", "data": null, "changes": [], "problem": null }
  ]
}
```

- `op` 는 `create` · `update` · `delete`. 한 번에 최대 10개.
- `update` 의 `data` 는 지금 값에 AI 가 바꾼 칸만 얹은 **전체 값**이고, `changes` 는 바뀐 칸의 앞 · 뒤입니다.
- AI 가 DB 에 없는 `id` 를 말했거나 값이 LiquorInput 규칙(위)에 어긋나면 그 항목은 `problem` 에 이유를 적고 `data` 는 `null` 이라 **승인할 수 없습니다**. 나머지 항목은 그대로 줍니다.
- AI 는 관리자가 준 사실만 쓰도록 시킵니다. 도수 · 용량 같은 필수 값을 모르면 만들지 않고 `reply` 로 되묻습니다. (그래도 틀릴 수 있으니 반드시 눈으로 확인)

`POST /admin/ai/apply` 요청: `{ "actions": [{ "op": "update", "id": 44, "data": LiquorInput }, { "op": "delete", "id": 45 }] }` (승인한 항목만, 1~10개, 위 `plan` 이 준 `op` · `id` · `data` 를 그대로)

응답: `{ "results": [{ "op": "update", "id": 44, "ok": true, "problem": null, "liquor": Liquor }, ...] }`

- 항목마다 따로 실행하고 따로 알려 줍니다. 하나가 실패해도(없는 `id` · 겹치는 `code` · 값 검사) 나머지는 반영됩니다.
- 요청의 `data` 는 `POST /admin/liquors` 와 똑같이 `LiquorInput` 규칙으로 다시 검사합니다.

공통 오류: 비밀번호 `401` · `429` · `503`(위와 같음), `GEMINI_API_KEY` 없음 `503`, AI 서비스 오류 `502`, AI 답이 약속한 모양이 아님 `502`, 요청 모양이 틀림 `422`.

### POST /chat

전통주 · 탐라아라길 안내 챗봇 "아라". 서버가 도감 데이터와 양조장 소개를 근거로 AI(Gemini)에 묻고, 그 안에서만 답합니다. 로그인 없이 쓸 수 있습니다.

요청:

```json
{
  "lang": "ko",
  "consent": "2026-12-04",
  "messages": [
    { "role": "user", "content": "고소리술이 뭐예요?" }
  ]
}
```

- `consent`: 사용자가 동의한 **개인정보 처리방침 버전**(시행일 글자). 서버의 `CONSENT_VERSION`(`api/config.py`)과 같아야 합니다. 챗봇에 쓴 글이 외부 AI 로 넘어가므로, 화면이 동의를 받은 뒤에만 보내게 하는 약속입니다. (서버가 사람의 동의를 직접 확인할 수는 없고, 화면이 받은 동의의 버전을 확인합니다.)
- 방침을 고쳐 버전을 올리면 옛 버전을 보내는 화면은 `403` 을 받고, 화면은 동의 안내를 다시 보여 줍니다. 버전은 웹 `brewery/src/lib/consent.ts` · 앱 `app/lib/consent.dart` · 서버 `api/config.py` 세 곳이 같아야 합니다.

- `lang`: `ko` · `en` · `zh` (기본 `ko`). 답도 이 언어로 옵니다.
- `messages`: 지금까지의 대화, 오래된 것부터. 1~20개이고 **마지막은 `user`** 여야 합니다. `role` 은 `user` · `assistant`, `content` 는 1~500자.
- 서버는 대화를 저장하지 않습니다. 화면이 이전 대화를 매번 함께 보냅니다.

응답:

```json
{ "reply": "고소리술은 …" }
```

- `consent` 가 없거나 서버의 버전과 다르면 `403` "개인정보 수집 · 이용 동의가 필요해요." (AI 를 부르지 않습니다)
- 한 사람(IP)이 1분에 12번을 넘기면 `429`.
- AI 키가 서버에 없으면 `503` "챗봇이 아직 준비되지 않았어요."
- AI 서비스가 응답하지 않거나 오류면 `502`. 화면은 오류 상태를 보여 주고 다시 시도하게 합니다.
- 전통주 · 탐라아라길과 상관없는 질문은 정중히 거절하고, 모르는 것은 지어내지 않고 "웹의 문의 구역" 으로 안내합니다.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)
