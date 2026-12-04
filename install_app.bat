@echo off
chcp 65001 >nul
rem 앱(app/)을 새로 빌드해서 켜져 있는 에뮬레이터 · 연결된 폰에 설치하고 실행합니다.
rem   install_app.bat          배포 서버(Vercel)에 붙는 앱
rem   install_app.bat local    내 컴퓨터 서버(app\env.json 의 주소, 보통 10.0.2.2:8000)에 붙는 앱
rem 앱 코드를 고쳤을 때만 실행하면 됩니다. 서버나 DB 만 고쳤다면 앱을 다시 켜기만 하세요.
cd /d "%~dp0app"

set "ADB=%ANDROID_HOME%\platform-tools\adb.exe"
if not exist "%ADB%" set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if not exist "%ADB%" (
  echo adb 를 찾지 못했어요. Android Studio 의 SDK 가 설치되어 있는지 확인하세요.
  exit /b 1
)

echo [1/3] 연결된 기기 확인 ...
"%ADB%" devices | findstr /R /C:"	device$" >nul || (
  echo       켜진 에뮬레이터나 연결된 폰이 없어요. Android Studio 에서 에뮬레이터를 켠 뒤 다시 실행하세요.
  exit /b 1
)

echo [2/3] 앱 빌드 중 ^(처음엔 몇 분 걸려요^) ...
if /i "%~1"=="local" (
  call flutter build apk --debug --dart-define-from-file=env.json || goto :fail
) else (
  call flutter build apk --debug --dart-define=API_URL=https://tamra-aragil-api.vercel.app || goto :fail
)

echo [3/3] 설치하고 실행 ...
"%ADB%" install -r build\app\outputs\flutter-apk\app-debug.apk || goto :fail
"%ADB%" shell monkey -p com.goldmagnet.jeju_hanbakwi 1 >nul 2>&1

echo.
echo   설치 끝. 앱이 켜졌어요.
exit /b 0

:fail
echo.
echo   실패했어요. 위의 오류 문구를 확인하세요.
exit /b 1
