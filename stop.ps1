Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  Stopping Dropship AI Studio Platform" -ForegroundColor Cyan
Write-Host "===================================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# 1. Kill service windows
Write-Host "`n[1/2] Stopping all microservices and client windows..." -ForegroundColor Yellow
taskkill /fi "WINDOWTITLE eq Dropship - API Gateway*" /f 2>$null | Out-Null
taskkill /fi "WINDOWTITLE eq Dropship - Pipeline Worker*" /f 2>$null | Out-Null
taskkill /fi "WINDOWTITLE eq Dropship - Frontend Client*" /f 2>$null | Out-Null

# 2. Stop Docker containers
Write-Host "[2/2] Stopping Docker containers (Zookeeper, Kafka, MongoDB)..." -ForegroundColor Yellow
docker compose down

Write-Host "`n===================================================================" -ForegroundColor Green
Write-Host " All services, servers, and containers have been cleanly stopped." -ForegroundColor Green
Write-Host "===================================================================" -ForegroundColor Green
