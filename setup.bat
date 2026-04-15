@echo off
REM Smart Health Monitoring System - Windows Setup

echo.
echo ==========================================
echo Smart Health Monitoring System - Setup
echo ==========================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python not found. Please install Python 3.9+
    echo Visit: https://www.python.org/
    exit /b 1
)

for /f "tokens=*" %%v in ('python --version 2^>^&1') do echo ✓ %%v
echo.

echo Setting up backend...
echo.

cd backend

if not exist "requirements.txt" (
    echo Error: requirements.txt not found
    exit /b 1
)

echo [1/4] Creating virtual environment...
python -m venv venv

echo [2/4] Activating virtual environment...
call venv\Scripts\activate.bat

echo [3/4] Installing dependencies...
python -m pip install --upgrade pip -q
pip install -r requirements.txt -q

echo [4/4] Generating synthetic training data and training model...
python data_generator.py
echo.
python model_pipeline.py

echo.
echo ==========================================
echo Backend setup complete!
echo ==========================================
echo.
echo To start the backend, run:
echo   cd backend
echo   venv\Scripts\activate
echo   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
echo.
echo API will be available at: http://localhost:8000
echo Interactive docs: http://localhost:8000/docs
echo.

cd ..

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Warning: npm not found. Please install Node.js
    echo Visit: https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version') do echo ✓ Node %%v
for /f "tokens=*" %%v in ('npm --version') do echo ✓ NPM %%v
echo.

echo Setting up frontend...
echo.

echo [1/2] Installing Node dependencies...
call npm install --silent

echo [2/2] Frontend ready!
echo.

echo ==========================================
echo Frontend setup complete!
echo ==========================================
echo.
echo To start the frontend, run:
echo   npm run dev
echo.
echo Dashboard will be available at: http://localhost:5173
echo.

echo ==========================================
echo NEXT STEPS
echo ==========================================
echo.
echo 1. Terminal 1 - Start Backend:
echo    cd backend ^&^& venv\Scripts\activate ^&^& uvicorn main:app --reload
echo.
echo 2. Terminal 2 - Start Frontend:
echo    npm run dev
echo.
echo 3. Terminal 3 (Optional) - Deploy ESP32:
echo    - Edit hardware\esp32_health_monitor.ino with your WiFi credentials
echo    - Upload to ESP32 via Arduino IDE
echo.
echo 4. Open Dashboard:
echo    http://localhost:5173
echo.
echo Mock data will display immediately. Real data from ESP32 when connected.
echo.
pause
