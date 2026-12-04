# 제출물 — 탐라아라길 양조장

| 파일 | 내용 |
|---|---|
| [tamra_portfolio(new2).pptx](tamra_portfolio%28new2%29.pptx) | **발표용 슬라이드 최신판** — 문제 5 · 챗봇 · 다음 단계 슬라이드 글 갱신 |
| [tamra_portfolio_slides(new2).pdf](tamra_portfolio_slides%28new2%29.pdf) | 위 PPT 를 PowerPoint 로 내보낸 PDF |
| [tamra_intro(new2).mp4](tamra_intro%28new2%29.mp4) | **소개 영상(3분 발표용) 1분 54초** (제주어 인사 포함) — 과제 안내(3분 발표)에 맞춰 나이 확인 · 역사 · 도감 · 번역 · 술 빚기 체험 · 개인정보 동의 · 챗봇 · 마무리로 줄임 |
| [qr_web.png](qr_web.png) | 배포한 웹 <https://tamra-aragil-brewery.vercel.app> 으로 가는 QR 코드 |

<img src="qr_web.png" alt="탐라아라길 양조장 웹으로 가는 QR 코드" width="180">

## 영상 순서

나이 확인 → 첫 화면 · 역사 · 도감 → 영어 · 중국어 번역 → 술 빚기 체험(곡식 → 찌기 → 발효 → 고소리로 내리기 → 이름 짓고 담기) → 나의 도감 → 개인정보 동의 → 챗봇 "아라"(제주어 인사) → 마무리

> 이전 판(옛 파일 · (new1))은 삭제했고 git 기록에 있습니다. 태그 `archive-2026-12-04` 에서 볼 수 있습니다.

## 다시 만드는 방법

- QR: `python -c "import qrcode; qrcode.make('https://tamra-aragil-brewery.vercel.app').save('portfolio/qr_web.png')"` (`pip install qrcode[pil]`)
- 소개 영상: `pip install playwright edge-tts imageio-ffmpeg` 후 `python portfolio/src/make_intro_video.py` — 장면별 해설을 음성으로 만들고 크롬으로 웹을 조작하며 녹화해 합침. 결과는 `tmp_video/tamra_intro(new2).mp4` 이므로 `portfolio/` 로 옮김
- 포트폴리오 문서(PDF): `python portfolio/src/build_portfolio.py` — 글은 이 파일 안에 있고, 크롬(헤드리스)으로 PDF 를 뽑으며 쪽마다 내용이 넘치지 않는지도 재 줍니다. 캡처 그림은 `portfolio/src/img/`
- 슬라이드 PDF: PowerPoint 에서 pptx 를 열고 "다른 이름으로 저장 → PDF"
