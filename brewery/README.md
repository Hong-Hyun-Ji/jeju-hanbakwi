# 탐라아라길 양조장 소개 페이지 (디자인 연습)

"탐라아라길 양조장 회사소개서(2026)" 의 내용을 바탕으로, 제주 술의 역사와 함께 들려주는 한 페이지 회사 소개입니다.

- 흰 종이 같은 바탕과 넓은 여백, 붉은 낙관 한 점. 이야기가 무거운 구역(역사 · 이름 · 체험 · 문의)만 검은 바탕입니다.
- 머리글: 자간을 넓게 벌린 영문 제목(H I S T O R Y) → 붉은 짧은 선 → 한글 명조 제목
- 첫 화면은 직접 그린 수묵 풍경(`public/art/ink-jeju.svg`) 위에 세로쓰기 제목
- 순서: 표지 → **제주 술의 역사** → **양조장 이야기** → 회사 개요 → 이름 → 사명 → 꽃술 3종(메뉴 이름 '제품') → 사업 → **제주 술 이야기(팸플릿) · 전통주 도감**(서버 `/liquors`, 실제 제주 술 20가지) → 기술 → **술 빚는 법** → 찾아가는 양조장 → **체험 프로그램** → 연혁 → 문의
- **세 언어**: 한국어 `/` · 영어 `/en` · 중국어(간체) `/zh`. 위 메뉴 오른쪽 버튼으로 바꾸며, 보던 구역을 그대로 이어 봅니다. 도감의 술 이름 · 맛 설명은 서버 데이터가 한국어뿐이라 한국어로 나옵니다.
- 회사소개서에 없는 내용(양조장 이야기의 '김녕' 장, 체험 프로그램 세부 시간 · 인원 · 순서)은 **예시 · 확정 전** 표시를 붙였습니다. 회사에 확인되면 글을 고치고 `draft` 를 `false` 로 바꾸세요.
- 제주 술 이야기: 여섯 장(좁쌀의 섬 · 오메기떡 · 고소리 · 쉰다리 · 감귤 · 지켜 온 사람들)을 버튼으로 넘겨 읽고, 장마다 "○○ 보러 가기" 를 누르면 아래 도감이 그 종류로 바뀝니다. 끝에 뒤집어 보는 퀴즈 카드 세 장. 장마다 출처(디지털제주문화대전 · 한국민족문화대백과 등)를 링크했습니다.
- 전통주 도감은 종류(탁주 · 약주 · 증류주 · 과실주)를 고르면 그 술의 내력이 함께 바뀝니다. 서버(api, 포트 8000)가 켜져 있어야 목록이 나옵니다.
- 도감의 술은 실제로 제주에서 빚는 술입니다. 이름 · 도수 · 용량 · 원료만 공개 자료에서 확인해 카드마다 출처를 링크하고, 설명은 직접 썼습니다. 제품 사진은 저작권이 있어 쓰지 않고 `public/bottles/` 의 직접 그린 병 그림을 씁니다. 술을 더하려면 `supabase/jeju_liquors.json` 을 고친 뒤 `python supabase/build_liquors.py` 를 실행합니다.
- **술 빚기 체험**(`/brew`, `/en/brew`, `/zh/brew`): '술 빚는 법' 아래 [체험해 보기] 를 누르면 메인과 따로 된 페이지로 갑니다. 곡식 고르기 → 꾹 눌러 찌기 → 누룩 세 번 뿌리기 → 날짜 · 온도로 발효 → 탁주로 거르기 / 약주로 떠내기 / 고소리로 내리기 → 숙성 → 이름 지어 완성. 계산은 `src/lib/brewSim.ts`(학습용 대략값).
- 꽃술 3종(동백꽃 · 유채꽃 · 메밀꽃 제주)은 탭으로 고르면 사진과 바탕색(분홍 · 노랑 · 초록)이 함께 바뀝니다.

## 실행

```powershell
npm --prefix brewery install
npm --prefix brewery run dev
```

`http://localhost:3001` (제주 한 바퀴 웹이 3000 을 쓰므로 3001 로 띄웁니다.)

검사: `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`

## 배포

| 무엇 | 주소 | Vercel 프로젝트 |
|---|---|---|
| 화면 | https://tamra-aragil-brewery.vercel.app | `tamra-aragil-brewery` (환경변수 `NEXT_PUBLIC_API_URL`) |
| 서버 | https://tamra-aragil-api.vercel.app | `tamra-aragil-api` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS`) |

두 프로젝트 모두 GitHub `Hong-Hyun-Ji/jeju-hanbakwi` 에 연결되어 있습니다.

- **`my-jeju` 브랜치에 푸시하면 자동으로 운영 주소에 다시 배포**됩니다.
- 화면은 `brewery/`, 서버는 `api/` 폴더만 봅니다(Root Directory). 그 폴더가 바뀌지 않은 푸시는 배포를 건너뜁니다.
- 다른 브랜치에 푸시하면 미리보기 주소만 생기고 운영 주소는 그대로입니다.
- 환경변수를 바꾼 뒤에는 Vercel → Deployments → **Redeploy** 를 눌러야 반영됩니다.

자동 검사(CI): 푸시할 때마다 GitHub Actions(`.github/workflows/ci.yml`)가 서버 `pytest` 와 양조장 `lint · tsc · test · build` 를 돌립니다. 결과는 GitHub 저장소의 **Actions** 탭과 커밋 옆 ✅ / ❌ 로 봅니다. ❌ 가 뜨면 그 단계의 기록을 열어 고친 뒤 다시 푸시하세요.

**검사를 통과해야만 배포됩니다.** Vercel 의 Deployment Checks 에 위 검사를 연결해 두어서, Vercel 은 빌드를 마친 뒤 GitHub 검사 결과를 기다립니다.

- ✅ 통과 → 운영 주소가 새 버전으로 바뀝니다.
- ❌ 실패 → 새 버전은 만들어지지만 운영 주소는 **이전 버전 그대로** 남습니다. 고쳐서 다시 푸시하면 됩니다.

| Vercel 프로젝트 | 기다리는 검사 |
|---|---|
| `tamra-aragil-brewery` | 양조장 화면 검사 (brewery) |
| `tamra-aragil-api` | 서버 테스트 (api) |

`.github/workflows/ci.yml` 의 job 이름(`name:`)을 바꾸면 Vercel 이 검사를 못 찾으니, 바꿨다면 Vercel → Settings → Build and Deployment → Deployment Checks 에서 다시 연결하세요.

## 고치는 곳

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 화면의 모든 글 (메뉴 · 각 구역) | `src/lib/dict/ko.ts` · `en.ts` · `zh.ts` — **세 파일을 함께** 고칩니다. 모양이 다르면 타입 검사 · 테스트에서 걸립니다 |
| 연락처 · 낙관 글자 | `src/lib/brand.ts` |
| 사진 경로 · 꽃술 색 | `src/lib/content.ts` |
| 언어 목록 · 가격 표시 | `src/lib/i18n.ts` |
| 색 · 글꼴 | `src/app/globals.css` |
| 사진 파일 | `public/products/` |

꽃술 3종 사진(`camellia.jpg` · `canola.jpg` · `buckwheat.jpg`)은 받은 제품 사진(600×600, 흰 바탕)으로 바꿨습니다. 흰 바탕은 화면에서 곱하기(multiply)로 겹쳐 꽃술 색 바탕에 녹아들게 합니다. 나머지 사진은 회사소개서 PDF 에서 잘라 낸 것이라 해상도가 낮습니다. 원본 사진을 받으면 같은 이름으로 바꿔 넣으세요.

## 지킬 것

- 도수 · 원료 · 가격 · 판매처는 회사에 확인한 것만 적습니다.
- 술을 알리는 페이지에는 음주 경고 문구를 남겨 둡니다.
