# 탐라아라길 양조장 — 제주 술 이야기

제주 구좌읍 김녕의 양조장 **탐라아라길**과 제주 전통주를 관광객에게 알리는 소개 웹 · 앱.
제주 술의 역사, 실제 제주 술 20가지 도감, 술 빚는 법(3D 고소리), 손으로 해 보는 **술 빚기 체험**, 내가 빚은 술을 모으는 **나의 도감**을 한국어 · 영어 · 중국어로 보여 줍니다.

수업 샘플 "제주 한 바퀴"(웹 · 앱 → 서버 → DB 구조)를 바탕으로, 주제를 양조장 소개로 바꿔 만들었습니다.

```
[brewery  Next.js] ─┐
                    ├─→ [api  FastAPI] ───→ Supabase (PostgreSQL)
[app      Flutter] ─┘        ├ GET  /liquors  실제 제주 술 20가지
                             └ POST /chat     챗봇 "아라" ──→ Gemini (AI 키는 서버에만)

[supabase/build_liquors.py]  jeju_liquors.json → seed_liquors.sql (DB 에 넣을 SQL 만들기)
```

### 화면

| 도감 (종류 탭 · 검색 · 출처 링크) | 술 빚기 체험 (고른 대로 다른 술) | 챗봇 "아라" |
|---|---|---|
| <img src="portfolio/src/img/z-catalog.jpg" alt="전통주 도감 화면" width="300"> | <img src="portfolio/src/img/z-brew-done.jpg" alt="술 빚기 체험 결과 화면" width="300"> | <img src="portfolio/src/img/w-chat.jpg" alt="챗봇 아라 화면" width="300"> |

## 목차

1. [제출물 — 포트폴리오 · 영상 · 배포 주소 · QR](#1-제출물--포트폴리오--영상--배포-주소--qr)
2. [무엇을 만들었나](#2-무엇을-만들었나)
   - [2-1. 쓴 기술](#2-1-쓴-기술) · [2-2. 내가 한 일 · AI가 한 일](#2-2-내가-한-일--ai가-한-일) · [2-3. 막힌 것과 해결](#2-3-막힌-것과-해결)
3. [폴더 구조](#3-폴더-구조)
4. [지키는 규칙](#4-지키는-규칙)
5. [다시 열었을 때 실행하기 (튜토리얼)](#5-다시-열었을-때-실행하기-튜토리얼)
6. [고친 뒤 검사 · 배포](#6-고친-뒤-검사--배포)
7. [막힐 때](#7-막힐-때)
8. [문서](#8-문서)

## 1. 제출물 — 포트폴리오 · 영상 · 배포 주소 · QR

파일은 모두 [portfolio/](portfolio/README.md) 폴더에 있습니다.

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 포트폴리오 (PDF 26쪽, 개요 · 아키텍처 · 유스케이스 · 기능/화면 명세 · DB · API · 테스트 · 배포) | [portfolio/tamra_portfolio(new3).pdf](portfolio/tamra_portfolio%28new3%29.pdf) |
| 2 | 포트폴리오 PPT (22장, 발표용 새 판) | [portfolio/tamra_portfolio(new4).pptx](portfolio/tamra_portfolio%28new4%29.pptx) · PDF로 내보낸 것 [portfolio/tamra_portfolio_slides(new4).pdf](portfolio/tamra_portfolio_slides%28new4%29.pdf) · 3분 발표 대본 [portfolio/tamra_script(new4).md](portfolio/tamra_script%28new4%29.md) · 예상 질문 [portfolio/tamra_qna.md](portfolio/tamra_qna.md) · 노션용 한 장 [portfolio/tamra_notion_page.md](portfolio/tamra_notion_page.md) |
| 2-1 | 포트폴리오 PPT 요약판 (7장 — 한 줄 소개 · 풀려는 문제 · 시연 화면 · 구조 · 내가 한 일 · 막힌 것과 해결 · 다음 계획, 노션 · 짧은 발표용) | [portfolio/tamra_portfolio_short(new1).pptx](portfolio/tamra_portfolio_short%28new1%29.pptx) · PDF [portfolio/tamra_portfolio_short(new1).pdf](portfolio/tamra_portfolio_short%28new1%29.pdf) |
| 3 | 웹 · 앱 시연 영상 (3분, 배포한 웹을 직접 조작하고 휴대폰 앱 화면까지 음성 해설 — 도감 검색 · 번역 · 술 빚기 · 개인정보 동의 · 챗봇 "아라" · 관리자 AI · 앱 포함) | [portfolio/tamra_intro(new4).mp4](portfolio/tamra_intro%28new4%29.mp4) |
| 3-1 | 발표 영상 (2분 50초, 3분 발표용 — PPT 슬라이드 17장으로 기능 · 구조 설명 + 음성 해설 + 자막. 3번 시연 영상과 따로 보는 영상) | [portfolio/tamra_talk(new1).mp4](portfolio/tamra_talk%28new1%29.mp4) |
| 4 | Vercel 배포 주소 | 웹 <https://tamra-aragil-brewery.vercel.app> · 서버 <https://tamra-aragil-api.vercel.app/liquors> (도감 데이터, 주소 설명 화면 `/docs` 는 보안상 배포에서 닫음) |
| 5 | 배포 주소 QR 코드 (웹으로 갑니다) | [portfolio/qr_web.png](portfolio/qr_web.png) |
| 6 | 노션 프로젝트 한 장 (왜 → 무엇을 → 어떻게 → 결과 → 배운 점, 링크 모음) | <https://app.notion.com/p/Notion-2c50634359148181b9c8fa4a4153b3f4> (로그인 없이 열림, 원본 글은 [portfolio/tamra_notion_page.md](portfolio/tamra_notion_page.md)) |

<img src="portfolio/qr_web.png" alt="탐라아라길 양조장 웹으로 가는 QR 코드" width="180">

영상 순서: 나이 확인 → 첫 화면 → 역사 → 도감 → 영어 · 중국어 번역 → 술 빚기 체험(곡식 → 찌기 → 누룩 · 발효 → 고소리로 내리기 → 이름 짓고 담기) → 나의 도감 → 챗봇 "아라"에게 질문 → 마무리.

## 2. 무엇을 만들었나

| 기능 | 웹 | 앱 | 내용 |
|---|---|---|---|
| 나이 확인 | ✅ | ✅ | 처음 들어오면 "19세 이상입니까?" — 술을 알리는 페이지라서 |
| 한 화면 소개 | ✅ | ✅ | 역사 · 양조장 · 회사 · 제품(꽃술 3종) · 빚는 법 · 체험 · 연혁 · 문의. 위 메뉴를 누르면 그 구역으로 |
| 세 언어 | ✅ `/` `/en` `/zh` | ✅ | 글은 웹 사전(`brewery/src/lib/dict`)을 앱이 그대로 가져다 씀 |
| 제주 술 이야기 | ✅ | ✅ | 여섯 장짜리 팸플릿 + 퀴즈 카드, 장마다 출처 링크 |
| 전통주 도감 | ✅ | ✅ | 서버 `GET /liquors` 에서 실제 제주 술 20가지. 종류 탭(탁주 · 약주 · 증류주 · 과실주) |
| 3D 고소리 | ✅ 3D | ✅ 단면 그림 | 소줏고리 안에서 술이 내려오는 모습 |
| 술 빚기 체험 | ✅ `/brew` | ✅ | 곡식 → 찌기 → 누룩 → 발효 → 거르기/떠내기/내리기 → 숙성 → 이름 짓기. 도수 계산은 학습용 대략값 |
| 나의 도감 | ✅ `/my` | ✅ | 체험에서 빚은 술을 이 기기에만 모아 보기(최대 30병, 로그인 없음) |
| 챗봇 "아라" | ✅ | ✅ | 헤드셋 낀 항아리 캐릭터. 도감 · 양조장 소개를 근거로 서버(`POST /chat`)가 AI 에 물어 답함. 처음 쓸 때 동의를 받음 |
| 개인정보 처리방침 | ✅ `/privacy` | ✅ | 챗봇 글이 외부 AI 로 넘어가는 것에 대한 안내 · 동의 · 철회 (초안, 회사 확인 전) |

## 2-1. 쓴 기술

| 층 | 쓴 것 |
|---|---|
| 웹 `brewery/` | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · three.js(3D 고소리) |
| 앱 `app/` | Flutter (Dart 3.9) — 웹과 같은 글 사전 · 같은 규칙 |
| 서버 `api/` | FastAPI (Python) — `routers → services → repo` 세 층 |
| DB · 로그인 | Supabase (PostgreSQL, 서버만 비밀 키로 접근) |
| AI | Google Gemini (챗봇 "아라" · 관리자 AI) — 키는 서버에만 |
| 배포 · 검사 | Vercel · GitHub Actions (pytest · vitest · flutter test) |

## 2-2. 내가 한 일 · AI가 한 일

AI 코딩 도구(Claude Code)와 함께 만들었습니다. 역할을 나눠서 일했습니다.

| 내가 정하고 확인한 것 | AI(Claude Code)가 한 것 |
|---|---|
| 누구를 위한 것인지(19세 이상 관광객)와 화면의 순서(역사 → 도감 → 양조장 → 체험) | 정한 순서대로 화면 · 서버 코드 작성 |
| 구조 · 보안 · 문구 규칙(`AGENTS.md`) | 규칙을 지키며 기능을 하나씩 구현 |
| 기능을 하나씩 요청하고, 결과를 크롬 · 에뮬레이터로 직접 눌러 확인 | 단위 테스트 · 화면 테스트 작성 |
| 사진 저작권 · 확인 안 된 정보를 걸러냄(직접 그린 병 그림, 출처 링크) | 출처 있는 사실만 도감에 넣는 코드 |
| 무엇을 확인했고 무엇이 남았는지 기록(`docs/CHECKLIST.md`) | 기록 갱신 · 커밋 · 푸시 |

AI 는 그럴듯하게 틀릴 수 있어서, **확인은 사람 몫**으로 두었습니다. 확인하지 못한 것은 ✅ 대신 ⏳ 로 남깁니다.

## 2-3. 막힌 것과 해결

| 막힌 곳 | 어떻게 풀었나 |
|---|---|
| 내용이 중구난방 | 관광객이 읽는 순서로 다시 짬 |
| 메뉴를 눌러도 엉뚱한 곳에 멈춤 | 처음 4초 동안 위치를 다시 맞춤 · 앱은 실제 스크롤 위치로 계산 |
| 글로는 어려운 증류 원리 | 돌려 보는 3D 고소리 + 속 들여다보기 |
| 한 번으로 끝나는 체험 | 로그인 없이 모으는 "나의 도감" |
| 사진 저작권 · 확인 안 된 정보 | 병 그림을 직접 그림 + 출처 링크 + "예시 · 확정 전" 표시 |
| 웹과 앱, 두 벌 유지 | 글 사전 한 곳 · 같은 규칙 · 같은 테스트 |
| AI 가 만든 코드 믿기 | `AGENTS.md` 규칙 · 재현 테스트 · 실제 실행 · `CHECKLIST` |

## 3. 폴더 구조

| 폴더 | 내용 |
|---|---|
| `brewery/` | **양조장 웹** (Next.js · 포트 3001) — 이 프로젝트의 웹 화면 |
| `app/` | **양조장 앱** (Flutter — 안드로이드 · 크롬) |
| `api/` | 서버 (FastAPI · 포트 8000) — `/health`, `/liquors`, `/chat` |
| `supabase/` | DB 테이블 정의(`migrations/`)와 전통주 데이터(`jeju_liquors.json` → `seed_liquors.sql`) |
| `portfolio/` | 제출물 (PPT · PDF · 영상 · QR) |
| `tools/` | `sync_readme.py` — README 의 서버 주소 표 · 테스트 개수를 코드에서 다시 만듦 |
| `docs/` | 문서 (아래 "문서" 표) |

**수업 샘플에서 남은 것 — 이 서비스는 쓰지 않습니다 (참고용)**

| 위치 | 내용 |
|---|---|
| `web/` | 수업 샘플 "제주 한 바퀴" 웹. **탐라아라길 양조장 웹은 `brewery/`** 입니다. |
| `dev/` | 샘플용 로컬 DB(Docker) 설정 |
| `api/routers/spots.py` | 샘플의 `/meta` · `/spots` 주소(관광지). 양조장 화면은 부르지 않음 |

헷갈리면 이 표만 기억하세요: **만든 것 = `brewery/` `app/` `api/`(`/liquors` `/chat`) `supabase/`**, 나머지는 샘플.

**서버 주소 (자동으로 맞춰지는 표)**

<!-- AUTO:api -->
| 방법 | 주소 | 무엇 |
|---|---|---|
| GET | `/health` | 서버가 켜져 있는지 확인 |
| GET | `/liquors` | 전통주 도감 (양조장 화면이 씀) |
| GET | `/liquors/{liquor_id}` | 전통주 도감 (양조장 화면이 씀) |
| POST | `/chat` | 챗봇 "아라" (양조장 화면이 씀) |
| GET | `/meta` | 수업 샘플의 관광지 (양조장 화면은 안 씀) |
| GET | `/spots` | 수업 샘플의 관광지 (양조장 화면은 안 씀) |
| GET | `/spots/{spot_id}` | 수업 샘플의 관광지 (양조장 화면은 안 씀) |
| POST | `/admin/ai/apply` | 관리자 |
| POST | `/admin/ai/plan` | 관리자 |
| GET | `/admin/check` | 관리자 |
| POST | `/admin/liquors` | 관리자 |
| DELETE | `/admin/liquors/{liquor_id}` | 관리자 |
| PUT | `/admin/liquors/{liquor_id}` | 관리자 |

*(이 표는 `tools/sync_readme.py` 가 서버 코드에서 만듭니다. 요청 · 응답 모양은 [docs/api.md](docs/api.md).)*
<!-- /AUTO:api -->

## 4. 지키는 규칙

자세한 것은 [AGENTS.md](AGENTS.md).

1. 화면(brewery, app)은 DB 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.**
2. **비밀 키는 `api/.env` 에만** 둡니다. `.env`, `.env.local`, `app/env.json` 은 git 에 올라가지 않습니다. 새 변수는 `*.example` 파일에 **이름만** 적습니다.
3. 도수 · 원료 · 가격은 공개 자료나 회사에 확인한 것만 적고, 확인 안 된 내용에는 "예시 · 확정 전" 표시를 붙입니다.
4. 술을 알리는 화면에는 음주 경고 문구를 남겨 둡니다.
5. 기능 하나마다 테스트 → 실제 실행 → 화면 확인 뒤에 커밋하고, [체크리스트](docs/CHECKLIST.md)에 적습니다.

## 5. 다시 열었을 때 실행하기 (튜토리얼)

준비물: Git · Node.js 22 이상 · Python 3.12 · Flutter 3.35 이상(앱을 켤 때만) · Android Studio(에뮬레이터를 쓸 때만)

> **가장 빠르게 보기만 하려면**: 설치 없이 <https://tamra-aragil-brewery.vercel.app> 을 열거나 위 QR 을 휴대폰으로 찍습니다.

> **Windows 에서 한 번에 켜고 끄기** (이미 설치돼 있을 때): 저장소 폴더의 `start.bat` 을 더블클릭하면 로컬 DB(Docker) · 서버(8000) · 웹(3001)이 켜지고 브라우저가 열립니다. 끌 때는 `stop.bat` 을 더블클릭합니다. 앱(Flutter)은 아래 5-4 로 따로 켭니다.

### 5-0. 코드 받기

```bash
git clone https://github.com/Hong-Hyun-Ji/jeju-hanbakwi.git
cd jeju-hanbakwi
git checkout my-jeju          # 양조장 작업은 이 브랜치에 있습니다
```

폴더는 `C:\work\jeju\jeju-hanbakwi` 처럼 **영문 경로**에 두세요(한글 경로에서는 Flutter 빌드가 실패할 수 있습니다). 이미 받아 두었다면 `git pull` 만 합니다.

### 5-1. DB (처음 한 번만)

Supabase 대시보드 > SQL Editor 에서 차례로 실행합니다. 이미 배포에 쓰는 DB 가 있으면 건너뜁니다.

1. [`supabase/migrations/`](supabase/migrations) 의 SQL 을 **번호 순서대로** (001 → 002 → 003 → 004)
2. [`supabase/seed_liquors.sql`](supabase/seed_liquors.sql) — 제주 술 20가지

술을 더하거나 고칠 때는 `supabase/jeju_liquors.json` 을 고친 뒤 `python supabase/build_liquors.py` 로 SQL 을 다시 만들고 2번을 다시 실행합니다.

### 5-2. 서버 (api) — 터미널 ①

```bash
cd api
python -m venv .venv                # 처음 한 번만
.venv\Scripts\activate              # macOS · Linux: source .venv/bin/activate
pip install -r requirements-dev.txt # 처음 한 번만
copy .env.example .env              # 처음 한 번만. 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload --port 8000
```

`.env` 에 채울 이름: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`(Supabase > Project Settings > API 의 service_role 키), `ALLOWED_ORIGINS`(서버를 부를 수 있는 웹 주소, 쉼표로 구분. 로컬 양조장 웹은 `http://localhost:3001` 을 꼭 넣습니다 — 비워 두면 수업 샘플의 3000 만 허락됩니다). **키 값은 다른 곳에 적거나 올리지 않습니다.**

확인: <http://localhost:8000/health> 가 `{"status":"ok"}`, <http://localhost:8000/docs> 에서 `GET /liquors` 를 눌러 `"total": 20` 이 오면 성공입니다.

### 5-3. 웹 (brewery) — 터미널 ②

```bash
cd brewery
npm install                          # 처음 한 번만
copy .env.local.example .env.local   # 처음 한 번만. 비워 두면 http://localhost:8000 을 부릅니다
npm run dev
```

<http://localhost:3001> 을 엽니다. "19세 이상입니까?" 에 "예" → 첫 화면. 도감에 술 카드가 보이면 서버와 연결된 것입니다.
서버 없이 배포 서버에 붙이려면 `.env.local` 에 `NEXT_PUBLIC_API_URL=https://tamra-aragil-api.vercel.app` 을 넣습니다(공개 주소라 괜찮습니다).

### 5-4. 앱 (app) — 터미널 ③

```bash
cd app
flutter pub get
copy env.example.json env.json       # 처음 한 번만

# 크롬으로 (가장 빠름)
flutter run -d chrome --dart-define=API_URL=http://localhost:8000

# 안드로이드 에뮬레이터로
flutter emulators                                   # 만들어 둔 에뮬레이터 이름 보기
flutter emulators --launch Medium_Phone_API_37.0    # 위 목록의 이름으로
flutter devices                                     # emulator-5554 가 보이면 준비 끝
flutter run --dart-define-from-file=env.json
```

`env.json` 의 `API_URL`:

| 어디서 켜나 | `API_URL` |
|---|---|
| 안드로이드 에뮬레이터 | `http://10.0.2.2:8000` (에뮬레이터 안에서 본 내 PC — 기본값) |
| 크롬 | `http://localhost:8000` |
| 진짜 휴대폰 · 서버를 켜지 않을 때 | `https://tamra-aragil-api.vercel.app` (배포 서버) |

실행 중 `r` 다시 그리기 · `R` 처음부터 · `q` 끝내기. 에뮬레이터는 Android Studio > Device Manager 에서 한 번만 만들어 둡니다. 더 자세한 것은 [app/README.md](app/README.md).

### 매일 다시 켜는 순서 (요약)

```bash
# ① 서버
cd api && .venv\Scripts\activate && uvicorn main:app --reload --port 8000
# ② 웹
cd brewery && npm run dev                 # → http://localhost:3001
# ③ 앱 (필요할 때)
cd app && flutter run --dart-define-from-file=env.json
```

## 6. 고친 뒤 검사 · 배포

| 어디 | 검사 명령 |
|---|---|
| 서버 `api/` | `pytest` |
| 웹 `brewery/` | `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build` |
| 앱 `app/` | `flutter analyze` · `flutter test` |

<!-- AUTO:tests -->
| 어디 | 검사 | 자동 테스트 |
|---|---|---|
| 서버 `api/` | `pytest` | 96건 |
| 웹 `brewery/` | `vitest` | 153건 |
| 앱 `app/` | `flutter test` | 174건 |

*(마지막으로 돌린 날 2026-12-07. `tools/sync_readme.py` 가 직접 돌려서 적습니다.)*
<!-- /AUTO:tests -->

웹 글을 고쳤으면 앱에도 옮깁니다: 저장소 루트에서 `node app/tool/export_dict.mjs` → `flutter test`.

**배포**: `my-jeju` 브랜치에 푸시하면

1. GitHub Actions(`.github/workflows/ci.yml`)가 서버 `pytest` 와 웹 `lint · tsc · test · build` 를 돌리고,
2. 통과하면 Vercel 이 운영 주소를 새 버전으로 바꿉니다. 실패하면 운영 주소는 이전 버전 그대로입니다.

| Vercel 프로젝트 | 보는 폴더 | 환경변수 (이름만) |
|---|---|---|
| `tamra-aragil-brewery` | `brewery/` | `NEXT_PUBLIC_API_URL` |
| `tamra-aragil-api` | `api/` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS` |

환경변수를 바꾼 뒤에는 Vercel > Deployments > **Redeploy** 를 눌러야 반영됩니다. 자세한 것은 [brewery/README.md](brewery/README.md#배포)와 [배포 안내](docs/deploy.md).

## 7. 막힐 때

| 증상 | 해결 |
|---|---|
| 웹 · 앱의 도감 자리에 "다시 시도" | 서버(5-2)가 꺼져 있거나 주소가 틀림. 나머지 화면은 그대로 보이는 게 정상 |
| 웹에서 서버를 부를 때 CORS 오류 | `api/.env` 의 `ALLOWED_ORIGINS` 에 웹 주소(`http://localhost:3001`)가 있는지 확인 후 서버 다시 켜기 |
| 포트가 이미 쓰는 중 | 전에 켠 서버 · 웹 터미널을 닫거나 `--port` 를 바꿈 |
| 앱 첫 빌드에서 NDK 내려받기 실패 | `%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\android.exe sdk install ndk/28.2.13676358` 로 직접 설치(한 번만) |
| 에뮬레이터 창이 떴다가 바로 꺼짐 | 저장된 상태 없이 새로 부팅: `%LOCALAPPDATA%\Android\Sdk\emulator\emulator -avd Medium_Phone_API_37.0 -no-snapshot-load` |

## 8. 문서

| 문서 | 내용 |
|---|---|
| [양조장 웹 안내](brewery/README.md) | 구역 순서, 세 언어, 실행 · 배포, "이걸 바꾸려면 어디를" |
| [양조장 앱 안내](app/README.md) | 실행, `env.json`, 폴더 안내, 웹과 글 맞추기 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹 · 앱이 함께 쓰는 약속) |
| [구조와 설계](docs/architecture.md) | 층 나누기(routers → services → repo), 자료가 흐르는 길 |
| [화면 · 디자인 기준](docs/design.md) | 색 · 모서리 · 글꼴 토큰 |
| [정보 정확성 확인](docs/accuracy.md) | 회사 정보 · 도감 20종을 어디에 맞춰 봤고 무엇이 확인 전인지 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [앱 스토어 배포 안내](docs/store-release.md) | Google Play · App Store 비용 · 조건 비교, 우리 앱의 부족한 점, 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고(✅) 무엇이 남았는지(⏳) |

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase(DB) · Vercel(웹 · 서버 배포) · GitHub Actions(자동 검사).
도감의 술 정보는 공개 자료에서 확인해 카드마다 출처를 링크했고, 제품 사진 대신 직접 그린 병 그림을 씁니다.

> 학습용 결과물(공식 안내 아님)입니다. 회사 내용은 "탐라아라길 양조장 회사소개서(2026)"를 바탕으로 했습니다.
> 지나친 음주는 건강을 해칩니다. 술은 만 19세부터 살 수 있습니다.
