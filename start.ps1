Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  Starting Dropship AI Studio - Full Platform" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# 1. Check Docker
Write-Host "`n[1/4] Checking Docker daemon status..." -ForegroundColor Yellow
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
Write-Host "`n[2/4] Starting Docker infrastructure (Zookeeper, Kafka, MongoDB)..." -ForegroundColor Yellow
docker compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to start Docker containers." -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 5

# 3. Launch Services
Write-Host "`n[3/4] Launching Microservices & Client..." -ForegroundColor Yellow
$gatewayDir = Join-Path $scriptDir "services\api-gateway"
$workerDir = Join-Path $scriptDir "services\pipeline-worker"
$clientDir = Join-Path $scriptDir "client"

Start-Process cmd.exe -ArgumentList "/k title Dropship - API Gateway && cd /d `"$gatewayDir`" && npm.cmd run dev"
Start-Process cmd.exe -ArgumentList "/k title Dropship - Pipeline Worker && cd /d `"$workerDir`" && npm.cmd run dev"
Start-Process cmd.exe -ArgumentList "/k title Dropship - Frontend Client && cd /d `"$clientDir`" && npm.cmd run dev"

# 4. Open Browser
Write-Host "`n[4/4] Opening browser to web dashboard..." -ForegroundColor Yellow
Start-Sleep -Seconds 4
Start-Process "http://localhost:5173"

Write-Host "`n===================================================================" -ForegroundColor Green
Write-Host " Dropship AI Studio is fully UP and RUNNING!" -ForegroundColor Green
Write-Host " - Frontend Dashboard: http://localhost:5173" -ForegroundColor White
Write-Host " - API Gateway:        http://localhost:5000" -ForegroundColor White
Write-Host " - Health Check:       http://localhost:5000/health" -ForegroundColor White
Write-Host " - Kafka Broker:       localhost:9092" -ForegroundColor White
Write-Host " - MongoDB:            localhost:27017" -ForegroundColor White
Write-Host " To stop everything, run .\stop.ps1 or stop.bat" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Green
