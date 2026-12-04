@echo off
chcp 65001 >nul
rem 서버(api, 8000)와 웹(brewery, 3001)을 켜고 브라우저를 엽니다. 이미 켜져 있으면 건너뜁니다.
cd /d "%~dp0"

echo [1/3] 로컬 DB(Docker) 켜는 중 ...
docker info >nul 2>&1 || (
  echo       Docker Desktop 을 켜는 중 ^(처음엔 1분쯤 걸려요^) ...
  start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
  for /l %%i in (1,1,60) do (docker info >nul 2>&1 || timeout /t 3 /nobreak >nul)
)
docker compose -f dev/docker-compose.yml up -d >nul 2>&1 && (echo       DB 준비됨.) || (echo       DB 를 켜지 못했어요. Docker Desktop 이 켜져 있는지 확인하세요.)

echo [2/3] 서버(api) 켜는 중 ...
netstat -ano | findstr /R /C:":8000 .*LISTENING" >nul && (echo       이미 켜져 있어요.) || (start "tamra-api" /min cmd /c "cd /d api && set "PYTHONUTF8=1" && .venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000")

echo [3/3] 웹(brewery) 켜는 중 ...
netstat -ano | findstr /R /C:":3001 .*LISTENING" >nul && (echo       이미 켜져 있어요.) || (start "tamra-web" /min cmd /c "cd /d brewery && npm run dev")

echo.
echo 준비될 때까지 기다리는 중 (최대 30초) ...
curl -s -o nul --retry 30 --retry-delay 1 --retry-connrefused http://localhost:8000/health
curl -s -o nul --retry 30 --retry-delay 1 --retry-connrefused http://localhost:3001/

echo.
echo   웹  : http://localhost:3001
echo   서버: http://localhost:8000/docs
echo   끄려면 stop.bat 을 실행하세요.
start http://localhost:3001
