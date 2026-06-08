@echo off
echo ========================================
echo   DocManager - Demarrage Backend
echo ========================================
cd /d "%~dp0backend"
echo.
echo [1/3] Installation des dependances...
pip install -r requirements.txt
echo.
echo [2/3] Migrations base de donnees...
python manage.py makemigrations users folders documents audit notifications
python manage.py migrate
echo.
echo [3/3] Donnees initiales...
python manage.py shell < scripts/init_data.py
echo.
echo ========================================
echo  Backend demarre sur http://localhost:8000
echo  Admin : http://localhost:8000/admin/
echo  Login : admin / Admin123!
echo ========================================
python manage.py runserver
pause
