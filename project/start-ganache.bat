@echo off
REM Ganache Setup and Start Script for Certificate System

echo.
echo ========================================
echo   GANACHE SETUP FOR CERTIFICATE SYSTEM
echo ========================================
echo.

REM Check if Ganache is installed
where ganache >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Ganache CLI not found. Installing globally...
    call npm install -g ganache
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install Ganache. Please install manually:
        echo npm install -g ganache
        pause
        exit /b 1
    )
    echo [✓] Ganache installed successfully
) else (
    echo [✓] Ganache is already installed
)

echo.
echo Starting Ganache on http://127.0.0.1:7545...
echo.
echo Configuration:
echo - RPC URL: http://127.0.0.1:7545
echo - Chain ID: 5777
echo - Mode: Deterministic
echo.
echo Press Ctrl+C to stop Ganache
echo.

REM Start Ganache with deterministic mode
ganache --host 127.0.0.1 --port 7545 --deterministic

pause
