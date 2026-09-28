#!/usr/bin/env bash
set -e

echo ""
echo "========================================"
echo "  DropLaunch — Setup Script"
echo "========================================"
echo ""

# 1. Check prerequisites
echo "[1/6] Checking prerequisites..."
command -v node >/dev/null 2>&1 || { echo "Node.js not found. Install from https://nodejs.org"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker not found. Install Docker Desktop."; exit 1; }
echo "  OK: Node $(node --version)"

# 2. Copy env
echo ""
echo "[2/6] Setting up environment file..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  Created .env — edit it with your API keys before starting"
else
  echo "  .env already exists, skipping"
fi

# 3. Dependencies
echo ""
echo "[3/6] Installing npm dependencies..."
npm install

# 4. Prisma
echo ""
echo "[4/6] Generating Prisma client..."
npx prisma generate

# 5. Docker
echo ""
echo "[5/6] Starting Docker services..."
docker compose up -d postgres redis
sleep 5

# 6. DB
echo ""
echo "[6/6] Running database push and seed..."
npx prisma db push
npm run db:seed

echo ""
echo "========================================"
echo "  Setup complete!"
echo "  Run: npm run dev"
echo "  Open: http://localhost:3000"
echo "========================================"
echo ""
