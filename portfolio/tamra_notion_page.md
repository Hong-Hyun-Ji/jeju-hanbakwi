# 탐라아라길 양조장 — 제주 술 이야기

![첫 화면](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/d-hero.jpg)

> 제주 구좌읍 김녕의 양조장 **탐라아라길**과 제주 전통주를, 제주를 찾는 **19세 이상 관광객**에게 알리는 웹 · 앱입니다.
> 읽는 데서 끝나지 않고 **직접 빚어 보게** 만든 것이 특징입니다. (학습용 결과물, 공식 안내 아님)

| | |
|---|---|
| 만든 사람 | 홍현지 |
| 쓴 것 | Next.js · Flutter · FastAPI · Supabase · Gemini · Vercel |
| 기간 · 형태 | 제주대 콘텐츠AI 부트캠프 기업 과제 · AI 코딩 도구(Claude Code)와 함께 |

---

## 바로 가기

| 무엇 | 주소 |
|---|---|
| 웹 (배포) | https://tamra-aragil-brewery.vercel.app |
| GitHub | https://github.com/Hong-Hyun-Ji/jeju-hanbakwi |
| 발표 영상 (2분 50초, 기능 · 구조 설명) | https://github.com/Hong-Hyun-Ji/jeju-hanbakwi/blob/my-jeju/portfolio/tamra_talk%28new1%29.mp4 |
| 웹 · 앱 시연 영상 (3분, 웹을 직접 조작하고 휴대폰 앱까지) | https://github.com/Hong-Hyun-Ji/jeju-hanbakwi/blob/my-jeju/portfolio/tamra_intro%28new4%29.mp4 |
| 요약 PPT 7장 (PDF) | https://github.com/Hong-Hyun-Ji/jeju-hanbakwi/blob/my-jeju/portfolio/tamra_portfolio_short%28new1%29.pdf |
| 발표 PPT 22장 · 포트폴리오 PDF · 대본 | https://github.com/Hong-Hyun-Ji/jeju-hanbakwi/tree/my-jeju/portfolio |

---

## 1. 왜 만들었나

- 제주 전통주는 역사와 이야기가 깊은데, 관광객은 "무슨 술이 있는지, 어디서 맛볼 수 있는지"를 알기 어렵습니다.
- 논이 경지의 1~2%뿐이라 쌀 대신 좁쌀과 보리로 빚었고, 13세기 몽골의 증류법이 더해져 오메기술과 고소리술이 됐습니다. 이 이야기를 **읽는 것보다 해 보게** 만들고 싶었습니다.

## 2. 무엇을 만들었나 — 기능 네 갈래

| 알기 | 찾기 | 경험하기 | 이어지기 |
|---|---|---|---|
| 역사 연표 · 팸플릿 · 퀴즈 | 도감 20종 · 챗봇 "아라" | 3D 고소리 · 술 빚기 · 나의 도감 | 체험 클래스 · 예약 문의 |

### 알기 — 역사와 퀴즈
탐라 시대부터 오늘까지를 연표와 여섯 장 팸플릿으로 읽고, 끝의 퀴즈 3문제로 카드를 뒤집어 정답을 맞힙니다.

![역사 연표](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-history.jpg)

![퀴즈 카드](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-quiz.jpg)

### 찾기 — 도감
실제 제주 술 20가지를 종류 탭과 이름 · 지역 · 맛 검색으로 찾습니다. 카드마다 **출처 링크**가 붙어 있고, 병 그림은 사진 대신 직접 그린 것(실제와 다르다고 표시)입니다.

![전통주 도감](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-catalog.jpg)

### 찾기 — 챗봇 "아라"
도감과 양조장 정보에 있는 것만 답하고, 가격 · 예약처럼 근거가 없으면 문의로 안내합니다. 처음 쓸 때 개인정보 동의를 받고, 음주 주의 문구를 덧붙입니다.

![챗봇 아라](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/w-chat.jpg)

### 경험하기 — 3D 고소리와 술 빚기
고소리를 돌려 보며 증류 원리를 익히고, 일곱 단계로 직접 술을 빚습니다. 고른 대로 다른 술이 나오고, 도수 계산은 "학습용 대략값"이라고 밝혔습니다.

![3D 고소리](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-process.jpg)

![술 빚기 결과](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-brew-done.jpg)

### 경험하기 — 나의 도감
빚은 술은 로그인 없이 이 기기에 모입니다(최대 30병). 다시 찾아올 이유가 됩니다.

![나의 도감](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/w-my.jpg)

### 이어지기 — 체험과 문의
체험은 실제 양조장 클래스와 예약 문의로 이어집니다.

![체험](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/z-experience.jpg)

### 운영 — 관리자 AI
관리자는 AI에게 말로 시킵니다. AI는 **제안만** 하고, 사람이 확인해 체크한 것만 도감에 반영됩니다.

![관리자](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/d-admin.jpg)

### 모두를 위해 · 앱
한국어 · 영어 · 중국어, 19세 확인, 움직임 줄이기를 지원합니다. 같은 기능을 휴대폰 앱(Flutter)으로도 만들어, 웹의 글 사전을 그대로 가져와 두 벌이 어긋나지 않게 했습니다.

![앱](https://raw.githubusercontent.com/Hong-Hyun-Ji/jeju-hanbakwi/my-jeju/portfolio/src/img/app-hero.jpg)

---

## 3. 구조

```
[웹 Next.js] ─┐
              ├─→ [서버 FastAPI] ──→ DB (Supabase)
[앱 Flutter] ─┘        └──→ AI (Gemini)   ← 키는 서버에만
```

- 화면은 화면만, 데이터는 항상 서버를 거칩니다. 서버는 `주소 → 일 → DB` 세 층으로 나눴습니다.
- 코드를 올리면 자동 검사(GitHub Actions)를 통과해야 배포됩니다.

## 4. 내가 한 일 · AI가 한 일

| 내가 정하고 확인한 것 | AI(Claude Code)가 한 것 |
|---|---|
| 누구를 위한 것인지와 화면의 순서(역사 → 도감 → 양조장 → 체험) | 정한 순서대로 화면 · 서버 코드 작성 |
| 구조 · 보안 · 문구 규칙(`AGENTS.md`) | 규칙을 지키며 기능을 하나씩 구현 |
| 기능을 하나씩 요청하고, 결과를 직접 눌러 확인 | 단위 테스트 · 화면 테스트 작성 |
| 사진 저작권 · 확인 안 된 정보를 걸러냄 | 출처 있는 사실만 도감에 넣는 코드 |
| 무엇을 확인했고 무엇이 남았는지 기록 | 기록 갱신 · 커밋 · 푸시 |

AI는 그럴듯하게 틀릴 수 있어서 **확인은 사람 몫**으로 두었습니다. 확인하지 못한 것은 ✅ 대신 ⏳ 로 남깁니다.

## 5. 결과

- 도감 20종 · 3개 언어 · 웹과 앱이 같은 글 사전을 씁니다.
- 테스트: 서버 pytest · 웹 vitest · 앱 flutter test 를 모두 통과시킨 뒤에 푸시했습니다(2026-12-08 기준 117 · 159 · 175건).
- 정보는 공개 자료에서 확인해 카드마다 출처를 링크했고, 확인 안 된 것은 "예시 · 확정 전"으로 표시했습니다.
- OWASP 기준으로 점검해 주소 종류 검사, 웹 보안 헤더, 배포 서버의 주소 설명 화면 닫기를 반영했습니다.

## 6. 막힌 것과 해결

| 막힌 곳 | 해결 |
|---|---|
| 내용이 중구난방 | 관광객이 읽는 순서로 다시 짬 |
| 메뉴를 눌러도 엉뚱한 곳에 멈춤 | 처음 4초 동안 위치를 다시 맞춤 |
| 글로는 어려운 증류 원리 | 돌려 보는 3D 고소리 |
| 한 번으로 끝나는 체험 | 로그인 없이 모으는 "나의 도감" |
| 사진 저작권 · 확인 안 된 정보 | 병 그림 직접 + 출처 링크 + 확정 전 표시 |
| 웹과 앱, 두 벌 유지 | 글 사전 한 곳 · 같은 규칙 · 같은 테스트 |
| AI 가 만든 코드 믿기 | 규칙 · 재현 테스트 · 실제 실행 · 체크리스트 |

## 7. 배운 점

1. **대상을 먼저 정하기** — 누구를 위한 것인지가 화면의 순서를 정합니다.
2. **설명보다 해 보게 하기** — 3D와 술 빚기가 글보다 기억에 남습니다.
3. **확인은 내 몫** — AI는 그럴듯하게 틀리니, 규칙을 정하고 테스트와 직접 실행으로 확인합니다.

## 8. 다음 계획

- 사진 사용 허락 · 가격 · 예약 방식 등 **회사에 확인할 것**이 남아 있습니다.
- 앱 스토어 배포(서명 키 · 비용 · 조건)는 `docs/store-release.md` 에 정리해 두었습니다.
