# 제출물 — 탐라아라길 양조장

| 파일 | 내용 |
|---|---|
| [tamra_portfolio(new3).pdf](tamra_portfolio%28new3%29.pdf) | 포트폴리오 문서 26쪽(기능 한눈에 · 퀴즈 · 관리자 기능 쪽 추가) — 도감 검색 · 커서 방식 API · 관리자 주소 · 관리자 AI 글 추가 |
| [tamra_portfolio(new4).pptx](tamra_portfolio%28new4%29.pptx) | **발표용 슬라이드 새 판 22장** — 흰 바탕 한 틀로 통일(어두운 장은 표지 · 마지막 장만), 웹 메뉴 8개를 장마다 확대한 화면 + 번호 표시 + 설명 3가지로 소개, 정보 정확성(출처 · 그림 · 확정 전) 장, 발표자 노트(3분 대본) · 마지막 장 QR. 대본은 [tamra_script(new4).md](tamra_script%28new4%29.md), 발표 뒤 질문 대비는 [tamra_qna.md](tamra_qna.md), 노션에 붙여 넣을 한 장은 [tamra_notion_page.md](tamra_notion_page.md) |
| [tamra_portfolio_short(new1).pptx](tamra_portfolio_short%28new1%29.pptx) · [PDF](tamra_portfolio_short%28new1%29.pdf) | **요약판 7장** — 22장 판에서 뽑음(한 줄 소개 · 풀려는 문제 · 시연 화면 · 구조 · 내가 한 일 · 막힌 것과 해결 · 다음 계획). 노션에 올리거나 짧게 발표할 때 |
| [tamra_portfolio_slides(new4).pdf](tamra_portfolio_slides%28new4%29.pdf) | 위 새 PPT 를 PowerPoint 로 내보낸 PDF(22쪽) |
| [tamra_intro(new4).mp4](tamra_intro%28new4%29.mp4) | **웹 · 앱 시연 영상 3분** (사이트가 안 열릴 때 대신 보여 주는 용도, 이전판 new3 는 웹만) (제주어 인사 포함) — 나이 확인 · 역사 · 도감 · **도감 검색** · 번역 · 술 빚기 체험 · 개인정보 동의 · 챗봇 · **관리자 AI** · **휴대폰 앱(역사 · 도감 · 빚는 법 · 챗봇)** · 마무리 |
| [tamra_talk(new1).mp4](tamra_talk%28new1%29.mp4) | **발표 영상 2분 50초(3분 발표용)** — PPT 슬라이드 17장을 화면으로, 기능 · 구조 설명을 음성 해설(edge-tts)과 자막(Noto Sans KR 굵은체)으로 붙임. 3분 이내 |
| [qr_web.png](qr_web.png) | 배포한 웹 <https://tamra-aragil-brewery.vercel.app> 으로 가는 QR 코드 |

<img src="qr_web.png" alt="탐라아라길 양조장 웹으로 가는 QR 코드" width="180">

## 영상 순서

나이 확인 → 첫 화면 · 역사 · 도감 → 도감 검색(한글 · 영어 이름) → 영어 · 중국어 번역 → 술 빚기 체험(곡식 → 찌기 → 발효 → 고소리로 내리기 → 이름 짓고 담기) → 나의 도감 → 개인정보 동의 → 챗봇 "아라"(제주어 인사) → 관리자 AI(말로 시키면 제안 → 사람이 체크해 반영) → 마무리

> 이전 판((new2) 이하)은 삭제했고 git 기록에 있습니다. 태그 `archive-2026-12-07`((new2) 포함) · `archive-2026-12-04`((new1) 포함)에서 볼 수 있습니다.
> 관리자 장면은 배포 서버의 도감을 바꾸지 않도록 **내 컴퓨터의 서버**에서 녹화했고, 만든 시연용 술은 녹화 뒤 지웠습니다.

## 다시 만드는 방법

- QR: `python -c "import qrcode; qrcode.make('https://tamra-aragil-brewery.vercel.app').save('portfolio/qr_web.png')"` (`pip install qrcode[pil]`)
- 소개 영상: `pip install playwright edge-tts imageio-ffmpeg` 후 `python portfolio/src/make_intro_video.py` — 장면별 해설을 음성으로 만들고 크롬으로 웹을 조작하며 녹화해 합침. 결과는 `tmp_video/tamra_intro(new3).mp4` 이므로 `portfolio/` 로 옮김. 관리자 장면(admin)을 위해 미리 로컬 api(8010, `ADMIN_TOKEN` 환경변수) · 로컬 web(3011)을 켜 둠 (자세한 것은 스크립트 머리말)
- 발표 영상: PowerPoint 로 슬라이드를 `tmp_video/slides/s01.png …` 로 뽑은 뒤 `python portfolio/src/make_talk_video.py` — 문장마다 음성을 만들고 그 길이에 맞춰 자막을 넣어 합침. 말 빠르기는 파일 안 `RATE`, 대본은 `SCRIPT`. 결과는 `tmp_video/tamra_talk(new1).mp4` 이며 마음에 들면 이 폴더로 옮김
- 포트폴리오 PPT: `python portfolio/src/add_admin_slide.py` (관리자 슬라이드 · 도감 · 목차 · 배운 점 글, 여러 번 실행해도 안전)
- 포트폴리오 문서(PDF): `python portfolio/src/build_portfolio.py` — 글은 이 파일 안에 있고, 크롬(헤드리스)으로 PDF 를 뽑으며 쪽마다 내용이 넘치지 않는지도 재 줍니다. 캡처 그림은 `portfolio/src/img/`
- 슬라이드 PDF: PowerPoint 에서 pptx 를 열고 "다른 이름으로 저장 → PDF"
