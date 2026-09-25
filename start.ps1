Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Starting AI Dropshipping SaaS System (Phase 1)" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# 1. Check Docker
Write-Host "`n[1/3] Checking Docker daemon status..." -ForegroundColor Yellow
$dockerOk = $false
try {
    $null = docker info 2>&1
    if ($LASTEXITCODE -eq 0) { $dockerOk = $true }
} catch {
    $dockerOk = $false
}

if (-not $dockerOk) {
    Write-Host "[INFO] Docker daemon is not active. Attempting to start Docker Desktop..." -ForegroundColor Yellow
    $dockerDesktopPaths = @(
        "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe",
        "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    )
    foreach ($path in $dockerDesktopPaths) {
        if (Test-Path $path) {
            Start-Process -FilePath $path
            break
        }
    }
    Write-Host "Waiting 25 seconds for Docker engine to initialize..." -ForegroundColor DarkGray
    Start-Sleep -Seconds 25
}

# 2. Spin up containers
Write-Host "`n[2/3] Starting Docker containers (Zookeeper, Kafka, MongoDB)..." -ForegroundColor Yellow
docker compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to start Docker containers." -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 5

# 3. Start API Gateway
Write-Host "`n[3/3] Launching API Gateway in a dedicated window..." -ForegroundColor Yellow
$gatewayDir = Join-Path $scriptDir "services\api-gateway"
if (-not (Test-Path (Join-Path $gatewayDir "node_modules"))) {
    Write-Host "[INFO] Installing dependencies in services\api-gateway..." -ForegroundColor Yellow
    Push-Location $gatewayDir
    & npm.cmd install
    Pop-Location
}

Start-Process cmd.exe -ArgumentList "/k cd /d `"$gatewayDir`" && echo API Gateway Live Logs && npm.cmd run dev"

Write-Host "`n===================================================" -ForegroundColor Green
Write-Host " System is UP and running!" -ForegroundColor Green
Write-Host " - API Gateway:  http://localhost:5000" -ForegroundColor White
Write-Host " - Health Check: http://localhost:5000/health" -ForegroundColor White
Write-Host " - Kafka:        localhost:9092" -ForegroundColor White
Write-Host " - MongoDB:      localhost:27017" -ForegroundColor White
Write-Host " To stop everything, run .\stop.ps1 or stop.bat" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Green
