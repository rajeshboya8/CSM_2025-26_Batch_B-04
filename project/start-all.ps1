# SRIT Certificate Verification System - Startup Script
Write-Host "Starting SRIT Certificate Verification System..." -ForegroundColor Green

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host "Node.js version: $(node -v)" -ForegroundColor Cyan
Write-Host "npm version: $(npm -v)" -ForegroundColor Cyan

# Start Hardhat Node (Blockchain)
Write-Host "`n[1/4] Starting Hardhat blockchain node..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\blockchain'; npx hardhat node" -WindowStyle Minimized
Start-Sleep -Seconds 5

# Deploy Contract
Write-Host "[2/4] Deploying smart contract..." -ForegroundColor Yellow
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
$contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"  # Update if different
cd ..

# Update .env files if needed
if (-not (Test-Path "backend\.env")) {
    Write-Host "[3/4] Creating backend .env file..." -ForegroundColor Yellow
    @"
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/srit_certificates
JWT_SECRET=dev-secret-change-me-in-production
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
CERTIFICATE_REGISTRY_ADDRESS=$contractAddress
INSTITUTE_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
INSTITUTE_WALLET_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=rzp_test_secret_placeholder
"@ | Out-File -FilePath "backend\.env" -Encoding utf8
}

if (-not (Test-Path "frontend\.env")) {
    Write-Host "[3/4] Creating frontend .env file..." -ForegroundColor Yellow
    @"
VITE_REGISTRY_ADDRESS=$contractAddress
"@ | Out-File -FilePath "frontend\.env" -Encoding utf8
}

# Check MongoDB
Write-Host "[4/4] Checking MongoDB..." -ForegroundColor Yellow
$mongoRunning = Get-Process -Name mongod -ErrorAction SilentlyContinue
if (-not $mongoRunning) {
    Write-Host "WARNING: MongoDB not running. Backend will fail without MongoDB." -ForegroundColor Red
    Write-Host "Install MongoDB from https://www.mongodb.com/try/download/community" -ForegroundColor Yellow
    Write-Host "Or use MongoDB Atlas (cloud) and update MONGO_URI in backend/.env" -ForegroundColor Yellow
} else {
    Write-Host "MongoDB is running." -ForegroundColor Green
}

# Start Backend
Write-Host "`nStarting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run dev" -WindowStyle Minimized

# Start Frontend
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow
Start-Sleep -Seconds 3
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev" -WindowStyle Minimized

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "All services starting..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:4000" -ForegroundColor Cyan
Write-Host "Blockchain: http://localhost:8545" -ForegroundColor Cyan
Write-Host "`nOpen http://localhost:5173 in your browser!" -ForegroundColor Yellow
Write-Host "`nNOTE: Make sure MongoDB is running for backend to work." -ForegroundColor Yellow
