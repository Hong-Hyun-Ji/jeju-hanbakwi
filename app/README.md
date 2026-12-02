# 탐라아라길 양조장 — 앱 (Flutter)

웹 소개 페이지 `brewery/`(Next.js) 의 내용을 휴대폰 앱으로 옮긴 것입니다.
나이 확인 → 한 화면 소개(역사 · 양조장 · 회사 · 제품 · 제주 술 이야기 · 전통주 도감 · 빚는 법 · 체험 · 연혁 · 협력) → 술 빚기 체험(7단계)까지, 한국어 · 영어 · 중국어로 볼 수 있습니다.

## 실행 방법

```bash
# 1) 서버 켜기 (다른 창에서, 저장소 루트 기준)
cd api
.venv\Scripts\activate             # macOS · Linux 는 source .venv/bin/activate
uvicorn main:app --reload --port 8000

# 2) 에뮬레이터 켜기
flutter emulators                                   # 만들어 둔 에뮬레이터 이름 보기
flutter emulators --launch Medium_Phone_API_37.0    # 이름은 위 목록에 나온 것으로
flutter devices                                     # emulator-5554 가 보이면 준비 끝

# 3) 앱 실행 (또 다른 창에서, 저장소 루트 기준)
cd app
flutter pub get
cp env.example.json env.json        # Windows PowerShell 은 copy 를 쓰세요
flutter run --dart-define-from-file=env.json                 # 안드로이드 에뮬레이터
flutter run -d chrome --dart-define=API_URL=http://localhost:8000   # 크롬
```

실행 중 터미널에서 `r` 은 바로 고친 화면 다시 그리기(hot reload), `R` 은 처음부터 다시 시작, `q` 는 끝내기입니다.

처음 빌드할 때 안드로이드 NDK 를 내려받으려다 실패하면 직접 설치합니다(한 번만):
`%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\android.exe sdk install ndk/28.2.13676358`

도감(전통주 목록)만 서버에서 받아 옵니다. 서버가 꺼져 있어도 나머지 화면은 그대로 보이고, 도감 자리에 "다시 시도" 가 나옵니다.

## 설정 값 (`env.json`)

- `API_URL`: 서버(FastAPI) 주소.
  - 안드로이드 에뮬레이터: `http://10.0.2.2:8000` (에뮬레이터 안에서 내 컴퓨터를 가리키는 주소)
  - 크롬: `http://localhost:8000`
  - 진짜 휴대폰: 배포한 서버 `https://tamra-aragil-api.vercel.app` (휴대폰은 내 컴퓨터의 localhost 에 닿지 않습니다)

비밀 키는 앱에 넣지 않습니다. 앱은 공개된 `/liquors` 주소만 부릅니다.

## 검사 명령

```bash
flutter analyze   # 정적 분석
flutter test      # 단위 · 위젯 테스트
```

## 폴더 안내 (`lib/`)

화면은 "그리기"만, 상태와 데이터 불러오기는 "컨트롤러"가 맡습니다. 계산은 화면 없는 순수 함수로 빼서 테스트합니다.

| 폴더 · 파일 | 하는 일 |
|---|---|
| `main.dart`, `app.dart`, `app_scope.dart` | 앱 시작점, 테마, 첫 화면(나이 확인 → 홈). `app_scope` 는 화면 어디서든 api · 글 사전 · 언어를 꺼내 쓰는 통로 |
| `screens/home_screen.dart` | 위 메뉴 + 한 줄로 이어지는 소개 구역들. 메뉴를 누르면 그 구역으로 스크롤 |
| `screens/sections/` | 소개 구역들(웹의 `components/` 하나하나에 해당) |
| `screens/brew_screen.dart` | 술 빚기 체험 7단계 (웹 `/brew`) |
| `screens/age_gate_screen.dart` | "19세 이상입니까?" 확인 창 |
| `controllers/` | `liquors_controller`(도감 불러오기 · 종류 탭), `brew_controller`(체험 단계 · 선택), `age_gate_controller`(나이 확인) |
| `widgets/` | 여러 구역이 쓰는 작은 위젯: 제목 · 낙관 · 세로쓰기(`section.dart`), 언어 버튼, 꾹 누르기 버튼, 술독 · 고소리 그림(`brew_art.dart`), 병 그림 |
| `models/liquor.dart` | 서버 `/liquors` 응답 모양 |
| `api/api_client.dart` | 서버와 통하는 **유일한 문**. 화면과 컨트롤러는 http 를 직접 부르지 않음 |
| `brew_sim.dart` | 체험의 도수 · 종류 계산 (웹 `brewSim.ts` 와 같은 식) |
| `dict.dart`, `i18n.dart` | 세 언어 글 사전 읽기, 가격 표기, 한국어 줄바꿈(단어 중간에서 끊지 않기) |
| `config.dart`, `brand.dart`, `theme.dart`, `content.dart` | 서버 주소 / 이름 · 연락처 / 색 · 글꼴 · 모서리 / 사진 파일 이름 |

## 웹과 맞추기

화면 글(세 언어)은 웹의 `brewery/src/lib/dict/{ko,en,zh}.ts` 를 그대로 가져와 `assets/dict/*.json` 으로 둡니다. 웹 글을 고쳤으면 저장소 루트에서:

```bash
node app/tool/export_dict.mjs     # Node 22.18 이상 (타입스크립트 파일을 바로 읽음)
```

그다음 `flutter test` 로 세 언어의 모양이 같은지 확인합니다. 병 그림(`assets/bottles/`)과 사진(`assets/products/`)도 웹 `brewery/public/` 의 파일을 복사한 것입니다.

## 이걸 바꾸려면 어디를 고치나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 화면 글 | 웹 `brewery/src/lib/dict/*.ts` 를 고치고 위 "웹과 맞추기" |
| 이름 · 전화 · 메일 | `lib/brand.dart` |
| 색 · 글꼴 크기 · 모서리 | `lib/theme.dart` — 값은 이 한 곳에서만 정의 |
| 위 메뉴(순서 · 이름) | 글 사전의 `nav` 와 `home_screen.dart` 의 구역 순서 |
| 체험의 도수 계산 | `lib/brew_sim.dart` (+ `test/brew_sim_test.dart`) |
| 새 API 메서드 | ① `docs/api.md` ② `lib/models/` ③ `lib/api/api_client.dart` ④ 컨트롤러 ⑤ `test/api_client_test.dart` |

전체 설명은 저장소 루트 README 참고.
