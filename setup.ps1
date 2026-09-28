#!/usr/bin/env pwsh
# DropLaunch — Windows Bootstrap Script

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  DropLaunch — Setup Script" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 1. Check prerequisites
Write-Host "[1/6] Checking prerequisites..." -ForegroundColor Yellow

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Error "Node.js is not installed. Please install from https://nodejs.org"
  exit 1
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Error "Docker is not installed. Please install Docker Desktop."
  exit 1
}

Write-Host "  OK: Node $(node --version), Docker ready" -ForegroundColor Green

# 2. Copy env file
Write-Host "`n[2/6] Setting up environment file..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "  Created .env from .env.example" -ForegroundColor Green
  Write-Host "  IMPORTANT: Edit .env and add your API keys before starting" -ForegroundColor Red
} else {
  Write-Host "  .env already exists, skipping" -ForegroundColor Gray
}

# 3. Install npm dependencies
Write-Host "`n[3/6] Installing npm dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed"; exit 1 }
Write-Host "  Dependencies installed" -ForegroundColor Green

# 4. Generate Prisma client
Write-Host "`n[4/6] Generating Prisma client..." -ForegroundColor Yellow
npx prisma generate
Write-Host "  Prisma client generated" -ForegroundColor Green

# 5. Start infrastructure
Write-Host "`n[5/6] Starting Docker services (postgres + redis)..." -ForegroundColor Yellow
docker compose up -d postgres redis
Start-Sleep -Seconds 5
Write-Host "  Services started" -ForegroundColor Green

# 6. Run DB migrations and seed
Write-Host "`n[6/6] Running database migrations and seed..." -ForegroundColor Yellow
npx prisma db push
npm run db:seed
Write-Host "  Database ready" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Setup complete!" -ForegroundColor Green
Write-Host "  Run: npm run dev" -ForegroundColor Cyan
Write-Host "  Open: http://localhost:3000" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
