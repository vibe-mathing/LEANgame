@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "node_modules\firebase\package.json" (
  call npm ci --ignore-scripts --no-audit --no-fund
  if errorlevel 1 goto finish
)
node start.mjs
:finish
pause
