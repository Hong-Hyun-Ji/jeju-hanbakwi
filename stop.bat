@echo off
chcp 65001 >nul
rem start.bat 으로 켠 서버(8000)와 웹(3001)을 끕니다.
echo 끄는 중 ...

rem 1) start.bat 이 연 창(자식 프로세스까지)
taskkill /F /T /FI "WINDOWTITLE eq tamra-api*" >nul 2>&1
taskkill /F /T /FI "WINDOWTITLE eq tamra-web*" >nul 2>&1

rem 2) 따로 켜 둔 것도 포트로 찾아서 끔
for %%P in (8000 3001) do (
  for /f "tokens=5" %%I in ('netstat -ano ^| findstr /R /C:":%%P .*LISTENING"') do (
    taskkill /F /T /PID %%I >nul 2>&1
  )
)

rem 3) 로컬 DB 는 멈추기만 함(데이터는 남음). Docker Desktop 자체는 그대로 둠
docker info >nul 2>&1 && docker compose -f "%~dp0dev\docker-compose.yml" stop >nul 2>&1

echo 끝났어요. (서버 8000, 웹 3001, 로컬 DB)
