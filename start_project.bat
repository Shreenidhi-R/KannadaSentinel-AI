@echo off
setlocal
title KannadaSentinel AI - Startup
cd /d "%~dp0"

echo ==========================================
echo       KannadaSentinel AI Startup
echo ==========================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo ERROR: Python was not found. Install Python and add it to PATH.
    pause
    exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js/npm was not found. Install Node.js and restart this file.
    pause
    exit /b 1
)
where git >nul 2>nul
if errorlevel 1 (
    echo ERROR: Git was not found. Install Git and restart this file.
    pause
    exit /b 1
)

echo Checking/downloading model files with Git LFS...
git lfs pull
if errorlevel 1 (
    echo ERROR: Git LFS download failed. Check Git LFS installation and internet access.
    pause
    exit /b 1
)

if not exist "venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ERROR: Could not create the Python virtual environment.
        pause
        exit /b 1
    )
)

echo Checking backend dependencies...
"venv\Scripts\python.exe" -m pip install -r "backend\requirements.txt"
if errorlevel 1 (
    echo ERROR: Backend dependency installation failed.
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    pushd "frontend"
    call npm install
    if errorlevel 1 (
        popd
        echo ERROR: Frontend dependency installation failed.
        pause
        exit /b 1
    )
    popd
)

echo.
echo Checking whether backend port 8000 is already in use...
netstat -ano | findstr /R /C:":8000 .*LISTENING" >nul
if errorlevel 1 (
    echo Starting backend...
    start "KannadaSentinel Backend" /D "%~dp0" "%~dp0venv\Scripts\python.exe" -m uvicorn backend.main:app --reload
) else (
    echo Backend is already running on port 8000. Skipping.
)

echo.
echo Checking whether frontend port 5173 is already in use...
netstat -ano | findstr /R /C:":5173 .*LISTENING" >nul
if errorlevel 1 (
    echo Starting frontend...
    start "KannadaSentinel Frontend" /D "%~dp0frontend" cmd /k npm run dev
) else (
    echo Frontend is already running on port 5173. Skipping.
)

echo.
echo Open http://localhost:5173 in your browser.
echo If the backend was just started, wait for IndicBERT to finish loading.
echo.
pause
endlocal
