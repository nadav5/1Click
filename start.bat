@echo off
setlocal enabledelayedexpansion
title Dropship AI SaaS - Startup
echo ===================================================
echo   Starting AI Dropshipping SaaS System (Phase 1)
echo ===================================================
echo.

cd /d "%~dp0"

:: 1. Check if Docker is running
echo [1/3] Checking Docker daemon status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] Docker daemon is not active. Attempting to launch Docker Desktop...
    if exist "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe" (
        start "" "%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop.exe"
    ) else if exist "C:\Program Files\Docker\Docker\Docker Desktop.exe" (
        start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    )
    echo Waiting 25 seconds for Docker engine to initialize...
    timeout /t 25 /nobreak >nul
)

docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is still not responding.
    echo Please make sure Docker Desktop is launched and running, then run start.bat again.
    echo.
    pause
    exit /b 1
)

:: 2. Spin up containers
echo.
echo [2/3] Starting Docker containers (Zookeeper, Kafka, MongoDB)...
docker compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] Failed to start Docker containers. Check docker-compose logs.
    echo.
    pause
    exit /b 1
)

echo Waiting 5 seconds for Kafka and MongoDB to be ready...
timeout /t 5 /nobreak >nul

:: 3. Check dependencies & launch API Gateway
echo.
echo [3/3] Launching API Gateway in a dedicated window...
if not exist "services\api-gateway\node_modules" (
    echo [INFO] Installing dependencies in services\api-gateway...
    cd services\api-gateway
    call npm.cmd install
    cd ..\..
)

start "Dropship - API Gateway" cmd /k "cd /d "%~dp0services\api-gateway" && echo =================================== && echo  API Gateway Server - Live Logs && echo =================================== && npm.cmd run dev"

echo.
echo ===================================================
echo  System is UP and running!
echo  - API Gateway:  http://localhost:5000
echo  - Health Check: http://localhost:5000/health
echo  - Kafka:        localhost:9092
echo  - MongoDB:      localhost:27017
echo.
echo  To stop the entire system, simply double-click stop.bat
echo ===================================================
echo.
pause
