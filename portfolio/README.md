# 제출물 — 탐라아라길 양조장

| 파일 | 내용 |
|---|---|
| [tamra_portfolio.pdf](tamra_portfolio.pdf) | **포트폴리오 문서** A4 25쪽 — 개요 · 목차 · 목적 · 도입 배경 · 아키텍처 · 도구 · 유스케이스 · 흐름도 · 기능/화면 명세 · DB · API · 실측 화면 · 문제 7가지 · 테스트 · 배포 · 한계 |
| [tamra_portfolio.pptx](tamra_portfolio.pptx) | 발표용 슬라이드 25장 (챗봇 "아라" 포함) — 주제 · 기획, 만들며 부딪힌 문제와 푼 방법, 구조, 기능, 회고 |
| [tamra_portfolio_slides.pdf](tamra_portfolio_slides.pdf) | 위 PPT 를 PowerPoint 로 내보낸 PDF |
| [tamra_intro.mp4](tamra_intro.mp4) | **소개 영상** 약 3분 16초 — 배포한 웹을 브라우저로 직접 조작하며 녹화하고 한국어 음성 해설을 붙임 (나이 확인 → 역사 · 도감 → 영어 · 중국어 번역 → 술 빚기 체험 → 나의 도감 → 챗봇 "아라") |
| [tamra_demo.mp4](tamra_demo.mp4) | 기능 소개 영상 2분 32초 — 안드로이드 에뮬레이터에서 배포 서버에 붙은 앱을 녹화 (소리 없음) |
| [qr_web.png](qr_web.png) | 배포한 웹 <https://tamra-aragil-brewery.vercel.app> 으로 가는 QR 코드 |

<img src="qr_web.png" alt="탐라아라길 양조장 웹으로 가는 QR 코드" width="180">

## 영상 순서

1. 앱을 처음 켜면 "19세 이상입니까?" → 예
2. 첫 화면을 내려 보고, 위 메뉴로 '역사' · '빚는 법' · '도감' 이동
3. 도감 아래 "나의 도감 보기" → 아직 빈 도감 → "술 빚기 체험하기"
4. 쌀 고르기 → 꾹 눌러 찌기 → 누룩 세 번 뿌리기 → 발효 → 탁주로 거르기(다섯 번 젓기) → 바로 병에
5. 완성 화면(도수 · 비슷한 실제 제주 술) → "나의 도감에 담기"

## 다시 만드는 방법

- QR: `python -c "import qrcode; qrcode.make('https://tamra-aragil-brewery.vercel.app').save('portfolio/qr_web.png')"` (`pip install qrcode[pil]`)
- 영상: 에뮬레이터에 앱을 설치하고 `adb shell screenrecord /sdcard/demo.mp4` 로 녹화한 뒤 `adb pull /sdcard/demo.mp4`
- 소개 영상: `pip install playwright edge-tts imageio-ffmpeg` 후 `python portfolio/src/make_intro_video.py` — 장면별 해설을 음성으로 만들고 크롬으로 웹을 조작하며 녹화해 합침. 결과는 `tmp_video/tamra_intro.mp4` 이므로 `portfolio/` 로 옮김
- 포트폴리오 문서(PDF): `python portfolio/src/build_portfolio.py` — 글은 이 파일 안에 있고, 크롬(헤드리스)으로 PDF 를 뽑으며 쪽마다 내용이 넘치지 않는지도 재 줍니다. 캡처 그림은 `portfolio/src/img/`
- 슬라이드 PDF: PowerPoint 에서 pptx 를 열고 "다른 이름으로 저장 → PDF"
