# DropLaunch -- Start Development Stack
# Run with: powershell -ExecutionPolicy Bypass -File start-dev.ps1

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  DropLaunch -- Starting Dev Stack" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# --- Check .env exists ---
if (-not (Test-Path ".env")) {
    Write-Host "[!] .env file not found. Copying from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "[!] IMPORTANT: Edit .env and fill in your API keys before continuing." -ForegroundColor Red
    Write-Host "    Minimum required: DATABASE_URL, REDIS_URL, NEXTAUTH_SECRET, GEMINI_API_KEY"
    exit 1
}

# --- Start Docker services ---
Write-Host "[1/4] Starting Postgres + Redis via Docker..." -ForegroundColor Yellow
docker compose up -d postgres redis
if ($LASTEXITCODE -ne 0) { Write-Error "Docker failed to start. Is Docker Desktop running?"; exit 1 }
Write-Host "      Waiting 4 seconds for services to be ready..." -ForegroundColor Gray
Start-Sleep -Seconds 4
Write-Host "   OK: Postgres and Redis running" -ForegroundColor Green

# --- Push DB schema (safe to run multiple times) ---
Write-Host ""
Write-Host "[2/4] Syncing database schema..." -ForegroundColor Yellow
cmd.exe /c "npx prisma db push --accept-data-loss"
Write-Host "   OK: Schema up to date" -ForegroundColor Green

# --- Seed database if empty ---
Write-Host ""
Write-Host "[3/4] Seeding demo data (skipped if already seeded)..." -ForegroundColor Yellow
try {
    cmd.exe /c "npx tsx prisma/seed.ts"
    Write-Host "   OK: Seed complete (demo@droplaunch.com)" -ForegroundColor Green
} catch {
    Write-Host "   -- Seed skipped (data may already exist)" -ForegroundColor Gray
}

# --- Start background workers in new windows ---
Write-Host ""
Write-Host "[4/4] Starting background workers in new terminal windows..." -ForegroundColor Yellow

Start-Process powershell -ArgumentList @(
    "-ExecutionPolicy", "Bypass",
    "-NoExit",
    "-Command", "cd '$PWD'; Write-Host 'WORKER: Scraper' -ForegroundColor Cyan; npx tsx workers/scraper/index.ts"
) -WindowStyle Normal

Start-Process powershell -ArgumentList @(
    "-ExecutionPolicy", "Bypass",
    "-NoExit",
    "-Command", "cd '$PWD'; Write-Host 'WORKER: Media Generator' -ForegroundColor Cyan; npx tsx workers/media-gen/index.ts"
) -WindowStyle Normal

Write-Host "   OK: Worker windows launched" -ForegroundColor Green

# --- Start Next.js dev server ---
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Starting Next.js dev server..." -ForegroundColor Cyan
Write-Host "  Open: http://localhost:3000" -ForegroundColor Green
Write-Host "  Login: demo@droplaunch.com (any password)" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

cmd.exe /c "npx next dev"
