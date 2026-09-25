@echo off
setlocal enabledelayedexpansion
title Dropship AI Studio - Full Platform Startup
echo ===================================================================
echo   Starting Dropship AI Studio - Full Microservices SaaS Platform
echo ===================================================================
echo.

cd /d "%~dp0"

:: 1. Check if Docker is running
echo [1/4] Checking Docker daemon status...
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
    echo [ERROR] Docker is not responding. Please make sure Docker Desktop is running, then run start.bat again.
    echo.
    pause
    exit /b 1
)

:: 2. Spin up containers
echo.
echo [2/4] Starting Docker infrastructure (Zookeeper, Kafka, MongoDB)...
docker compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] Failed to start Docker containers. Check docker-compose logs.
    echo.
    pause
    exit /b 1
)

echo Waiting 5 seconds for message broker and database to be ready...
timeout /t 5 /nobreak >nul

:: 3. Launch Services
echo.
echo [3/4] Launching Microservices & Servers...

:: 3.1 Start API Gateway
start "Dropship - API Gateway" cmd /k "cd /d "%~dp0services\api-gateway" && echo =================================== && echo  API Gateway Server (Port 5000) && echo =================================== && npm.cmd run dev"

:: 3.2 Start Pipeline Worker (Scraper, Copywriter, Image Studio, UI Builder)
start "Dropship - Pipeline Worker" cmd /k "cd /d "%~dp0services\pipeline-worker" && echo =================================================== && echo  AI Pipeline Worker (Kafka Consumers A, B, C, D) && echo =================================================== && npm.cmd run dev"

:: 3.3 Start Frontend Client Dashboard
start "Dropship - Frontend Client" cmd /k "cd /d "%~dp0client" && echo =================================== && echo  React Client Dashboard (Port 5173) && echo =================================== && npm.cmd run dev"

echo.
echo [4/4] Opening browser to web dashboard...
timeout /t 4 /nobreak >nul
start http://localhost:5173

echo.
echo ===================================================================
echo  Dropship AI Studio is fully UP and RUNNING!
echo.
echo  - Frontend Dashboard: http://localhost:5173
echo  - API Gateway:        http://localhost:5000
echo  - Health Check:       http://localhost:5000/health
echo  - Kafka Broker:       localhost:9092
echo  - MongoDB:            localhost:27017
echo.
echo  To shut down all services and containers, run stop.bat
echo ===================================================================
echo.
pause
