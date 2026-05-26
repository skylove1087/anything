@echo off
title VisionAI Studio Launcher
color 0a

echo ===================================================================
echo          KHOI DONG HE THONG VISIONAI STUDIO - PHIÊN BAN 2.0
echo ===================================================================
echo.
echo  [*] Thu muc du an: D:\anything\apps\web
echo  [*] Dang khoi dong server phat trien (dev server) phia sau...

:: Chuyen den dung thu muc web tren o dia D
cd /d "D:\anything\apps\web"

:: Chay npm run dev o che do cua so thu nho de server luon hoat dong
start "VisionAI Dev Server" /min cmd /c "npm run dev"

echo  [*] Dang cho he thong khoi dong on dinh trong 4 giay...
timeout /t 4 /nobreak >nul

echo  [*] Mo trinh duyet truy cap: http://localhost:4000...
start http://localhost:4000

echo.
echo ===================================================================
echo   [OK] VISIONAI STUDIO DA DUOC KHOI DONG THANH CONG!
echo   Server se tiep tuc chay an duoi thanh Taskbar (Minimized).
echo   Ban co the bat dau trai nghiem ung dung tren trinh duyet.
echo   Cua so nay se tu dong dong sau 5 giay...
echo ===================================================================
timeout /t 5 >nul
exit
