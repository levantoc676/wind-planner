@echo off
setlocal
title telegram-pc-notification - Cai dat bao bat may qua Telegram
set "PS1=%~dpn0.ps1"

rem ---- Tu xin quyen Admin ----
net session >nul 2>&1
if errorlevel 1 (
  echo Dang xin quyen Admin...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

rem ---- Kiem tra script da co chua ----
if not exist "%PS1%" (
  echo [LOI] Khong tim thay %PS1%
  echo Hay dat file %~n0.ps1 - Buoc 4 - cung thu muc voi file .bat nay:
  echo   %~dp0
  echo.
  pause
  exit /b 1
)

echo Dung script: %PS1%
echo.
echo [1/4] Tat Fast Startup ...
powercfg /h off
if errorlevel 1 (echo   [LOI] Khong tat duoc Fast Startup) else (echo   OK)

echo [2/4] Tao task bao khi KHOI DONG ...
schtasks /create /tn "BaoBatMay" /sc onstart /ru SYSTEM /rl HIGHEST /f /tr "powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"%PS1%\""

echo [3/4] Tao task bao khi THUC DAY tu che do ngu ...
schtasks /create /tn "BaoThucDay" /sc onevent /ec System /ru SYSTEM /rl HIGHEST /f /mo "*[System[Provider[@Name='Microsoft-Windows-Power-Troubleshooter'] and EventID=1]]" /tr "powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"%PS1%\""

echo.
choice /c YN /m "[Tuy chon] Khoa file %~n0.ps1 de nguoi dung thuong khong doc duoc token"
if errorlevel 2 goto test
icacls "%PS1%" /inheritance:r /grant:r SYSTEM:F Administrators:F >nul
if errorlevel 1 (echo   [LOI] Khong khoa duoc file) else (echo   OK - chi SYSTEM va Admin doc duoc file)

:test
echo.
echo [4/4] Chay thu task - kiem tra dien thoai trong vai giay ...
schtasks /run /tn "BaoBatMay" >nul

echo.
echo ============================================================
echo  XONG! Dien thoai se nhan tin "PC vua duoc BAT..."
echo  Thu them: Restart may, va cho may Sleep roi bat lai.
echo.
echo  Go bo: schtasks /delete /tn BaoBatMay /f
echo         schtasks /delete /tn BaoThucDay /f
echo         powercfg /h on
echo ============================================================
pause
