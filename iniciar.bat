@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Necesitas Node.js: https://nodejs.org & pause & exit /b 1)
start "" http://localhost:4180
node servidor.mjs
pause
