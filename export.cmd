@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul || goto needs
where ffmpeg.exe >nul 2>nul || goto needs
node -e "require.resolve('playwright-core')" >nul 2>nul
if errorlevel 1 (
  call npm.cmd ci --ignore-scripts --no-audit --no-fund
  if errorlevel 1 goto fail
)
if "%~1"=="" (
  node tools/render.mjs
) else (
  if /i not "%~x1"==".json" goto needs
  node tools/render.mjs "%~f1"
)
if errorlevel 1 goto fail
echo Done.
pause
exit /b 0
:needs
echo Drag a JSON file onto this script. Node.js, FFmpeg and Microsoft Edge are required.
:fail
echo Export failed. Check the message above.
pause
exit /b 1
