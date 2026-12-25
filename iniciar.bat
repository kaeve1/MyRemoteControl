@echo off
title Controle da TV
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js em https://nodejs.org e abra de novo. & pause & exit /b)
if not exist node_modules call npm install --no-fund --no-audit
node server.mjs --abrir || pause
