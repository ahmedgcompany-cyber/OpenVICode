@echo off
cd /d "%~dp0"
title OpenVICode

echo ============================================
   OpenVICode — Desktop Launcher
   Close this window to shut down the app
============================================
echo.

:: Check prerequisites
where bun >nul 2>&1
if %errorlevel% neq 0 (
    echo [MISSING] bun is not installed. Install it from https://bun.sh
    pause
    exit /b 1
)

:: Build packages that need it
echo [1/4] Building shared types...
cd packages\shared
bun run build >nul 2>&1
cd ..\..

echo [2/4] Building server...
cd packages\server
bun run build >nul 2>&1
cd ..\..

echo [3/4] Building frontend...
cd packages\frontend
bun run build >nul 2>&1
cd ..\..

echo [4/4] Building desktop...
cd packages\desktop
set NODE_ENV=production
bun run build >nul 2>&1
cd ..\..

echo.
echo Starting OpenVICode...
echo.
echo   The app window will appear once the server is ready.
echo   Keep this window open — closing it stops the app.
echo.

cd packages\desktop
set NODE_ENV=production
node_modules\.bin\electron.cmd dist\main.js

echo.
echo OpenVICode closed.
pause
