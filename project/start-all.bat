@echo off
REM SRIT System Startup Script
REM Starts MongoDB, Hardhat, Backend, and Frontend

echo.
echo ========================================
echo   SRIT Certificate System - Full Startup
echo ========================================
echo.

REM Kill any existing Node processes
echo [1/5] Stopping any existing Node processes...
taskkill /F /IM node.exe >nul 2>&1

REM Start MongoDB
echo [2/5] Checking MongoDB...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="1" (
    echo Starting MongoDB...
    start "" "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "C:\Program Files\MongoDB\Server\8.2\data"
    timeout /t 3 /nobreak
) else (
    echo MongoDB is already running
)

REM Start Hardhat
echo [3/5] Starting Hardhat blockchain node...
cd /d "c:\Users\suman\OneDrive\Desktop\project\blockchain"
start "Hardhat Node" cmd /k "npx hardhat node"
timeout /t 5 /nobreak

REM Start Backend
echo [4/5] Starting backend server...
cd /d "c:\Users\suman\OneDrive\Desktop\project\backend"
start "Backend Server" cmd /k "node src/index.js"
timeout /t 4 /nobreak

REM Start Frontend
echo [5/5] Starting frontend development server...
cd /d "c:\Users\suman\OneDrive\Desktop\project\frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo   System Startup Complete!
echo ========================================
echo.
echo Services:
echo   - MongoDB:   http://localhost:27017
echo   - Hardhat:   http://localhost:8545
echo   - Backend:   http://localhost:4000
echo   - Frontend:  http://localhost:5173
echo.
echo Press Ctrl+C in any window to stop that service
echo.
pause
