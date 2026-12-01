# 탐라아라길 양조장 소개 페이지 (디자인 연습)

"탐라아라길 양조장 회사소개서(2026)" 의 내용을 바탕으로, 제주 술의 역사와 함께 들려주는 한 페이지 회사 소개입니다.

- 흰 종이 같은 바탕과 넓은 여백, 붉은 낙관 한 점. 이야기가 무거운 구역(역사 · 이름 · 체험 · 문의)만 검은 바탕입니다.
- 머리글: 자간을 넓게 벌린 영문 제목(H I S T O R Y) → 붉은 짧은 선 → 한글 명조 제목
- 첫 화면은 직접 그린 수묵 풍경(`public/art/ink-jeju.svg`) 위에 세로쓰기 제목
- 순서: 표지 → **제주 술의 역사** → 회사 개요 → 이름 → 사명 → 꽃술 3종 → 사업 → 제품 → **전통주 도감**(서버 `/liquors`, 샘플 40건) → 기술 → 체험 → 연혁 → 문의
- 전통주 도감은 종류(탁주 · 약주 · 증류주 · 과실주)를 고르면 그 술의 내력이 함께 바뀝니다. 서버(api, 포트 8000)가 켜져 있어야 목록이 나옵니다.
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

고친 뒤 다시 올리기 (각 폴더에서):

```powershell
vercel deploy --prod
```

환경변수를 바꾼 뒤에도 다시 올려야 반영됩니다.

## 고치는 곳

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 회사 이름 · 연락처 · 위 메뉴 | `src/lib/brand.ts` |
| 각 구역의 글 · 사진 경로 | `src/lib/content.ts` |
| 색 · 글꼴 | `src/app/globals.css` |
| 사진 파일 | `public/products/` |

사진은 회사소개서 PDF 에서 잘라 낸 것이라 해상도가 낮습니다. 원본 사진을 받으면 같은 이름으로 바꿔 넣으세요.

## 지킬 것

- 도수 · 원료 · 가격 · 판매처는 회사에 확인한 것만 적습니다.
- 술을 알리는 페이지에는 음주 경고 문구를 남겨 둡니다.
