# 제출물 — 탐라아라길 양조장

| 파일 | 내용 |
|---|---|
| [tamra_portfolio.pdf](tamra_portfolio.pdf) | **포트폴리오 문서** A4 25쪽 — 개요 · 목차 · 목적 · 도입 배경 · 아키텍처 · 도구 · 유스케이스 · 흐름도 · 기능/화면 명세 · DB · API · 실측 화면 · 문제 7가지 · 테스트 · 배포 · 한계 |
| [tamra_portfolio.pptx](tamra_portfolio.pptx) | 발표용 슬라이드 25장 (챗봇 "아라" 포함) — 주제 · 기획, 만들며 부딪힌 문제와 푼 방법, 구조, 기능, 회고 |
| [tamra_portfolio_slides.pdf](tamra_portfolio_slides.pdf) | 위 PPT 를 PowerPoint 로 내보낸 PDF |
| [tamra_intro.mp4](tamra_intro.mp4) | **소개 영상** 약 3분 16초 — 배포한 웹을 브라우저로 직접 조작하며 녹화하고 한국어 음성 해설을 붙임 (나이 확인 → 역사 · 도감 → 영어 · 중국어 번역 → 술 빚기 체험 → 나의 도감 → 챗봇 "아라") |
| [tamra_portfolio(new1).pdf](tamra_portfolio%28new1%29.pdf) | **(new1) 포트폴리오 문서 다시 만듦** — 테스트 359건(서버 52 · 웹 139 · 앱 168), 개인정보 동의 · 처리방침(F-14), 챗봇 한글 섞임 보강, 커밋 95개로 고침. 옛 파일과 비교용으로 남겨 둠 |
| [tamra_portfolio(new1).pptx](tamra_portfolio%28new1%29.pptx) | **(new1) 슬라이드** — 챗봇 슬라이드에 개인정보 동의를 더함 |
| [tamra_portfolio_slides(new1).pdf](tamra_portfolio_slides%28new1%29.pdf) | 위 (new1) PPT 를 PowerPoint 로 내보낸 PDF |
| [tamra_intro(new1).mp4](tamra_intro%28new1%29.mp4) | **(new1) 소개 영상** 약 3분 31초 — 챗봇 앞에 개인정보 동의 화면(체크 → 동의하고 시작)을 넣고 해설을 고침 |
| [tamra_portfolio(new2).pdf](tamra_portfolio%28new2%29.pdf) | **(new2) 포트폴리오 문서 최신판** — (new1) 에 더해 "공식 안내 아님" 표시 · 사진 출처 · 정보 확인 문서(`docs/accuracy.md`) · 제주어 인사 · 새 앱 첫 화면 캡처 · 커밋 106개 반영, 낡은 "번역 없음" 문장 정리 |
| [tamra_portfolio(new2).pptx](tamra_portfolio%28new2%29.pptx) | **(new2) 슬라이드 최신판** — 문제 5 · 챗봇 · 다음 단계 슬라이드 글 갱신 |
| [tamra_portfolio_slides(new2).pdf](tamra_portfolio_slides%28new2%29.pdf) | 위 (new2) PPT 를 PowerPoint 로 내보낸 PDF |
| [tamra_intro(new2).mp4](tamra_intro%28new2%29.mp4) | **(new2) 3분 발표용 짧은 소개 영상 1분 54초** (제주어 인사 포함) — 과제 안내(3분 발표)에 맞춰 나이 확인 · 역사 · 도감 · 번역 · 술 빚기 체험 · 개인정보 동의 · 챗봇 · 마무리로 줄임 |
| [qr_web.png](qr_web.png) | 배포한 웹 <https://tamra-aragil-brewery.vercel.app> 으로 가는 QR 코드 |

<img src="qr_web.png" alt="탐라아라길 양조장 웹으로 가는 QR 코드" width="180">

## 영상 순서

나이 확인 → 첫 화면 → 역사 → 도감 → 영어 · 중국어 번역 → 술 빚기 체험(곡식 → 찌기 → 누룩 · 발효 → 고소리로 내리기 → 이름 짓고 담기) → 나의 도감 → 챗봇 "아라"에게 질문 → 마무리

## 다시 만드는 방법

- QR: `python -c "import qrcode; qrcode.make('https://tamra-aragil-brewery.vercel.app').save('portfolio/qr_web.png')"` (`pip install qrcode[pil]`)
- 소개 영상: `pip install playwright edge-tts imageio-ffmpeg` 후 `python portfolio/src/make_intro_video.py` — 장면별 해설을 음성으로 만들고 크롬으로 웹을 조작하며 녹화해 합침. 결과는 `tmp_video/tamra_intro(new1).mp4` 이므로 `portfolio/` 로 옮김
- 포트폴리오 문서(PDF): `python portfolio/src/build_portfolio.py` — 글은 이 파일 안에 있고, 크롬(헤드리스)으로 PDF 를 뽑으며 쪽마다 내용이 넘치지 않는지도 재 줍니다. 캡처 그림은 `portfolio/src/img/`
- 슬라이드 PDF: PowerPoint 에서 pptx 를 열고 "다른 이름으로 저장 → PDF"
