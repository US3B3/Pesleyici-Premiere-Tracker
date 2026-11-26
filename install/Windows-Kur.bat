@echo off
rem Pesleyici Premiere Pro eklentisini kurar (cift tiklayin)
set "SOURCE=%~dp0.."
set "TARGET=%APPDATA%\Adobe\CEP\extensions\com.pesleyici.panel"

rem Imzasiz eklentilere izin ver (Premiere 2020 ve sonrasi)
for %%v in (9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul

if exist "%TARGET%" rmdir /s /q "%TARGET%"
xcopy "%SOURCE%\CSXS" "%TARGET%\CSXS\" /e /i /q /y >nul
copy /y "%SOURCE%\index.html" "%TARGET%\" >nul
copy /y "%SOURCE%\host.jsx" "%TARGET%\" >nul
copy /y "%SOURCE%\tracker.js" "%TARGET%\" >nul
if exist "%SOURCE%\bin" xcopy "%SOURCE%\bin" "%TARGET%\bin\" /e /i /q /y >nul

rem ffmpeg (video karelerini okumak icin gerekli)
if exist "%TARGET%\bin\ffmpeg.exe" goto ffok
if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\ffmpeg.exe" goto ffok
where ffmpeg >nul 2>nul && goto ffok
where winget >nul 2>nul || goto ffmanual
echo ffmpeg kuruluyor (winget)...
winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
goto done

:ffmanual
echo.
echo UYARI: ffmpeg bulunamadi ve winget yok.
echo https://www.gyan.dev/ffmpeg/builds/ adresinden "ffmpeg-release-essentials.zip" indirin,
echo icindeki bin klasorundeki ffmpeg.exe ve ffprobe.exe dosyalarini su klasore koyun:
echo %TARGET%\bin
goto done

:ffok
echo ffmpeg bulundu.

:done
echo.
echo Pesleyici kuruldu. Premiere Pro'yu yeniden baslatin:
echo Window ^> Extensions ^> Pesleyici
echo.
pause
