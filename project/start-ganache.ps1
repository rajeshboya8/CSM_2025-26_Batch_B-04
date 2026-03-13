# Ganache Setup and Start Script for Certificate System

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  GANACHE SETUP FOR CERTIFICATE SYSTEM" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Ganache is installed
$ganacheFound = $null
$ganacheFound = @(ganache --version 2>$null)

if ($ganacheFound.Count -gt 0) {
    Write-Host "[✓] Ganache is already installed" -ForegroundColor Green
} else {
    Write-Host "[!] Ganache CLI not found. Installing globally..." -ForegroundColor Yellow
    Write-Host ""
    
    npm install -g ganache
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install Ganache" -ForegroundColor Red
        Write-Host "Run: npm install -g ganache"
        pause
        exit 1
    }
    
    Write-Host "[✓] Ganache installed successfully" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting Ganache on http://127.0.0.1:7545..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Configuration:" -ForegroundColor Yellow
Write-Host "  - RPC URL: http://127.0.0.1:7545" -ForegroundColor Gray
Write-Host "  - Chain ID: 5777" -ForegroundColor Gray
Write-Host "  - Mode: Deterministic" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop Ganache" -ForegroundColor Yellow
Write-Host ""

# Start Ganache with deterministic mode
ganache --host 127.0.0.1 --port 7545 --deterministic

Write-Host ""
pause

