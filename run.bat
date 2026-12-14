@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Wind Planner
set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"
where node >nul 2>&1 || goto web
where cargo >nul 2>&1 || goto web
echo [Wind Planner] Dang khoi dong app...
if not exist node_modules call npm install
call npm run dev
goto end
:web
echo [Wind Planner] May chua co Node.js hoac Rust - mo ban web trong trinh duyet.
start "" "%~dp0src\index.html"
timeout /t 5 >nul
:end
