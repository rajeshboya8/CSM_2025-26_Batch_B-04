# Kill existing Node processes
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Start MongoDB if not running
$mongod = Get-Process mongod -ErrorAction SilentlyContinue
if (-not $mongod) {
    Write-Host "Starting MongoDB..." -ForegroundColor Cyan
    Start-Process -FilePath "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" `
                  -ArgumentList "--dbpath `"C:\Program Files\MongoDB\Server\8.2\data`"" `
                  -WindowStyle Hidden
    Start-Sleep -Seconds 3
}

# Start Hardhat node if not running
$hardhat = Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*hardhat*" }
if (-not $hardhat) {
    Write-Host "Starting Hardhat node..." -ForegroundColor Cyan
    Push-Location "C:\Users\suman\OneDrive\Desktop\project\blockchain"
    Start-Process -FilePath "npm" `
                  -ArgumentList "run", "node" `
                  -WindowStyle Minimized
    Pop-Location
    Start-Sleep -Seconds 5
}

# Start backend
Write-Host "Starting backend server..." -ForegroundColor Green
Push-Location "C:\Users\suman\OneDrive\Desktop\project\backend"
Start-Process -FilePath "npm" `
              -ArgumentList "run", "dev" `
              -WindowStyle Normal

Write-Host "Waiting for backend to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test the connection
$retries = 5
while ($retries -gt 0) {
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:4000/" -ErrorAction Stop
        Write-Host "✓ Backend is running and responding!" -ForegroundColor Green
        Write-Host "✓ Response: $($response.Content)" -ForegroundColor Green
        break
    }
    catch {
        Write-Host "Attempting connection ($retries retries left)..." -ForegroundColor Yellow
        $retries--
        Start-Sleep -Seconds 2
    }
}

if ($retries -eq 0) {
    Write-Host "✗ Failed to connect to backend!" -ForegroundColor Red
}

Pop-Location
