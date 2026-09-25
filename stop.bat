@echo off
setlocal
title Dropship AI Studio - Full Platform Shutdown
echo ===================================================================
echo   Stopping Dropship AI Studio Platform
echo ===================================================================
echo.

cd /d "%~dp0"

:: 1. Terminate all running service windows
echo [1/2] Stopping all microservices and frontend processes...
taskkill /fi "WINDOWTITLE eq Dropship - API Gateway*" /f >nul 2>&1
taskkill /fi "WINDOWTITLE eq Dropship - Pipeline Worker*" /f >nul 2>&1
taskkill /fi "WINDOWTITLE eq Dropship - Frontend Client*" /f >nul 2>&1

:: 2. Stop Docker Compose containers
echo [2/2] Stopping Docker containers (Zookeeper, Kafka, MongoDB)...
docker compose down

echo.
echo ===================================================================
echo  All microservices, servers and containers have been cleanly stopped.
echo ===================================================================
echo.
pause
