@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale Node.js desde https://nodejs.org y vuelva a ejecutar. & pause & exit /b 1)
call npm install --no-fund --no-audit || (pause & exit /b 1)
call npx playwright-core install ffmpeg || (pause & exit /b 1)
node pruebas.js
pause
