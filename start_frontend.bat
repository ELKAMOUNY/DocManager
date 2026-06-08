@echo off
echo ========================================
echo   DocManager - Demarrage Frontend
echo ========================================
cd /d "%~dp0frontend"
echo.
echo [1/2] Installation des dependances npm...
npm install
echo.
echo [2/2] Demarrage du serveur React...
echo.
echo ========================================
echo  Frontend demarre sur http://localhost:3000
echo ========================================
npm run dev
pause
