@echo off
chcp 65001 >nul
title Playwright Automation
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed. Download it from https://nodejs.org  (LTS version^), then run this file again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo  Installing project packages (first time only^)...
  call npm install
)

echo  Checking Playwright browsers...
call npx playwright install chromium firefox webkit

:menu
echo.
echo  ==============================================
echo     Playwright Automation - choose what to run
echo  ==============================================
echo   1. Run ALL main tests (UI + API, fast, hidden browser)
echo   2. WATCH the browser while tests run (headed)
echo   3. Interactive UI Mode (pick tests, time-travel)
echo   4. Smoke tests only
echo   5. API tests only
echo   6. Cross-browser (Chrome + Firefox + Safari)
echo   7. Open last HTML report
echo   0. Exit
echo.
set /p choice=" Your choice: "

if "%choice%"=="1" call npm test & call npm run report & goto menu
if "%choice%"=="2" call npm run test:headed & call npm run report & goto menu
if "%choice%"=="3" call npm run test:ui & goto menu
if "%choice%"=="4" call npm run test:smoke & call npm run report & goto menu
if "%choice%"=="5" call npm run test:api & call npm run report & goto menu
if "%choice%"=="6" call npm run test:cross-browser & call npm run report & goto menu
if "%choice%"=="7" call npm run report & goto menu
if "%choice%"=="0" exit /b 0
goto menu
