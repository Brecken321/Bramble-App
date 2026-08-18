@echo off
REM ===========================================================================
REM  Bramble - double-click to run the app.
REM
REM  Node.js is NOT installed system-wide on this machine. A self-contained copy
REM  lives in .tooling\node and is added to PATH for this window only, so
REM  nothing outside this folder is touched.
REM ===========================================================================

cd /d "%~dp0"
set "PATH=%~dp0.tooling\node;%PATH%"

if not exist ".tooling\node\node.exe" (
  echo.
  echo   ERROR: the bundled Node runtime is missing from .tooling\node
  echo   Re-download it from https://nodejs.org/dist/ ^(the win-x64 .zip^)
  echo   and extract it there.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies for the first time...
  call npm install --no-fund --no-audit
)

echo.
echo   Bramble is starting...
echo   Open  http://localhost:5173  in your browser.
echo   Close this window to stop the server.
echo.

start "" http://localhost:5173
call npm run dev
