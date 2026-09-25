@echo off
setlocal
title Dropship AI SaaS - Shutdown
echo ===================================================
echo   Stopping AI Dropshipping SaaS System
echo ===================================================
echo.

cd /d "%~dp0"

:: 1. Terminate API Gateway process window
echo [1/2] Stopping API Gateway window...
taskkill /fi "WINDOWTITLE eq Dropship - API Gateway*" /f >nul 2>&1

:: 2. Stop Docker Compose containers
echo [2/2] Stopping Docker containers (Zookeeper, Kafka, MongoDB)...
docker compose down

echo.
echo ===================================================
echo  All services and containers have been stopped.
echo ===================================================
echo.
pause
