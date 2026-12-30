@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
title YouTube Downloader
color 0A

set "OUT=%USERPROFILE%\Downloads\YouTube"
if not exist "%OUT%" mkdir "%OUT%"

where yt-dlp >nul 2>nul
if errorlevel 1 (
    echo [LOI] Chua cai yt-dlp. Mo PowerShell va chay:
    echo     winget install yt-dlp.yt-dlp
    echo     winget install Gyan.FFmpeg
    echo.
    pause
    exit /b
)

:MENU
cls
echo ==============================================
echo            YOUTUBE DOWNLOADER
echo ==============================================
echo  File luu tai: %OUT%
echo ----------------------------------------------
echo   1. Tai video (MP4, chat luong tot nhat)
echo   2. Tai MP3 (1 bai)
echo   3. Tai ca playlist ra MP3
echo   4. Tai ca playlist ra MP4
echo   5. Cap nhat yt-dlp
echo   6. Mo thu muc chua file
echo   0. Thoat
echo ==============================================
set "CHON="
set /p "CHON=Chon so roi bam Enter: "

if "%CHON%"=="1" goto VIDEO
if "%CHON%"=="2" goto MP3
if "%CHON%"=="3" goto PL_MP3
if "%CHON%"=="4" goto PL_MP4
if "%CHON%"=="5" goto UPDATE
if "%CHON%"=="6" (start "" "%OUT%" & goto MENU)
if "%CHON%"=="0" exit /b
goto MENU

:GETLINK
set "LINK="
echo.
set /p "LINK=Dan link YouTube (chuot phai de dan) roi bam Enter: "
if "!LINK!"=="" (
    echo Chua nhap link!
    goto GETLINK
)
exit /b

:VIDEO
call :GETLINK
yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --no-playlist -o "%OUT%\%%(title)s.%%(ext)s" "!LINK!"
goto DONE

:MP3
call :GETLINK
yt-dlp -x --audio-format mp3 --audio-quality 0 --no-playlist -o "%OUT%\%%(title)s.%%(ext)s" "!LINK!"
goto DONE

:PL_MP3
call :GETLINK
yt-dlp -x --audio-format mp3 --audio-quality 0 --yes-playlist -o "%OUT%\%%(playlist_title)s\%%(playlist_index)s - %%(title)s.%%(ext)s" "!LINK!"
goto DONE

:PL_MP4
call :GETLINK
yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --yes-playlist -o "%OUT%\%%(playlist_title)s\%%(playlist_index)s - %%(title)s.%%(ext)s" "!LINK!"
goto DONE

:UPDATE
echo.
yt-dlp -U
if errorlevel 1 winget upgrade yt-dlp.yt-dlp
goto DONE

:DONE
echo.
echo ==============================================
echo  Xong! Bam phim bat ky de quay lai menu.
echo ==============================================
pause >nul
goto MENU
