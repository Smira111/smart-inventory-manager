@echo off
echo =============================================
echo    Smart Grocery List & Inventory Manager
echo =============================================
echo.
echo STEP 1: Starting Backend (Flask on port 5000)...
echo   Wait for "Running on http://127.0.0.1:5000" before using app
echo.

cd /d "%~dp0smartgrocery\backend"
start "Backend - Flask :5000" cmd /k "pip install -r requirements.txt && python app.py"

echo Waiting 4 seconds for backend to start...
timeout /t 4 /nobreak > nul

echo.
echo STEP 2: Starting Frontend (React on port 5173)...
cd /d "%~dp0smartgrocery\frontend"
start "Frontend - React :5173" cmd /k "npm install && npm run dev"

echo.
echo =============================================
echo  Backend  running at: http://localhost:5000
echo  Frontend running at: http://localhost:5173
echo =============================================
echo  Open http://localhost:5173 in your browser
echo  Register a new account to get started!
echo =============================================
pause
