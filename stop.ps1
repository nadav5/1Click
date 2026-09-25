Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Stopping AI Dropshipping SaaS System" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# 1. Kill API Gateway window if running
Write-Host "`n[1/2] Stopping API Gateway window..." -ForegroundColor Yellow
taskkill /fi "WINDOWTITLE eq Dropship - API Gateway*" /f 2>$null | Out-Null

# 2. Stop Docker containers
Write-Host "[2/2] Stopping Docker containers (Zookeeper, Kafka, MongoDB)..." -ForegroundColor Yellow
docker compose down

Write-Host "`n===================================================" -ForegroundColor Green
Write-Host " All services and containers have been stopped." -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Green
