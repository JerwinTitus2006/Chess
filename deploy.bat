@echo off
setlocal enabledelayedexpansion

echo 🏗  Chess Platform Deployment Script (Windows)
echo ================================================

REM Check if Docker is installed
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is required but not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is required but not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

REM Show usage function
if "%1"=="" goto show_usage
if "%1"=="help" goto show_usage
if "%1"=="-h" goto show_usage
if "%1"=="--help" goto show_usage

REM Parse arguments
set COMMAND=%1
set BUILD_FLAG=false
set DETACH_FLAG=false

:parse_args
shift
if "%1"=="" goto execute_command
if "%1"=="--build" set BUILD_FLAG=true
if "%1"=="--detach" set DETACH_FLAG=true
goto parse_args

:execute_command

if "%COMMAND%"=="dev" goto start_dev
if "%COMMAND%"=="prod" goto start_prod
if "%COMMAND%"=="build" goto build_images
if "%COMMAND%"=="stop" goto stop_services
if "%COMMAND%"=="clean" goto clean_up
if "%COMMAND%"=="logs" goto show_logs
if "%COMMAND%"=="health" goto check_health

echo ❌ Unknown command: %COMMAND%
goto show_usage

:show_usage
echo Usage: %0 [COMMAND] [OPTIONS]
echo.
echo Commands:
echo   dev        Start development environment
echo   prod       Start production environment
echo   build      Build all Docker images
echo   stop       Stop all services
echo   clean      Remove all containers, images and volumes
echo   logs       Show logs from all services
echo   health     Check health of all services
echo.
echo Options:
echo   --build    Force rebuild of Docker images
echo   --detach   Run in background (detached mode)
echo.
pause
exit /b 0

:check_env
if not exist .env (
    echo ⚠️  .env file not found. Creating from .env.example...
    if exist .env.example (
        copy .env.example .env >nul
        echo ✅ .env file created. Please review and update the settings.
    ) else (
        echo ❌ .env.example not found. Please create .env manually.
        pause
        exit /b 1
    )
)
goto :eof

:start_dev
echo 🚀 Starting development environment...
call :check_env

if "%BUILD_FLAG%"=="true" (
    docker-compose down
    docker-compose build
)

if "%DETACH_FLAG%"=="true" (
    docker-compose up -d
) else (
    docker-compose up
)
goto end

:start_prod
echo 🚀 Starting production environment...
call :check_env

if "%BUILD_FLAG%"=="true" (
    docker-compose -f docker-compose.prod.yml down
    docker-compose -f docker-compose.prod.yml build
)

if "%DETACH_FLAG%"=="true" (
    docker-compose -f docker-compose.prod.yml up -d
) else (
    docker-compose -f docker-compose.prod.yml up
)
goto end

:build_images
echo 🔨 Building Docker images...
docker-compose build
docker-compose -f docker-compose.prod.yml build
echo ✅ All images built successfully
goto end

:stop_services
echo 🛑 Stopping all services...
docker-compose down
docker-compose -f docker-compose.prod.yml down
echo ✅ All services stopped
goto end

:clean_up
echo 🧹 Cleaning up Docker resources...
echo.
set /p REPLY=Are you sure you want to remove all containers, images, and volumes? [y/N]: 
if /i "%REPLY%"=="y" (
    docker-compose down -v
    docker-compose -f docker-compose.prod.yml down -v
    docker system prune -af --volumes
    echo ✅ Cleanup completed
) else (
    echo ❌ Cleanup cancelled
)
goto end

:show_logs
echo 📋 Showing logs from all services...

REM Check if development services are running
docker-compose ps -q >nul 2>&1 && (
    docker-compose logs -f
    goto end
)

REM Check if production services are running
docker-compose -f docker-compose.prod.yml ps -q >nul 2>&1 && (
    docker-compose -f docker-compose.prod.yml logs -f
    goto end
)

echo No running services found
goto end

:check_health
echo 🏥 Checking service health...

REM Check if development services are running
docker-compose ps -q >nul 2>&1 && (
    echo 📊 Development services status:
    docker-compose ps
    echo.
    echo 🔍 Testing API endpoints...
    
    curl -s http://localhost:5000/health >nul 2>&1 && (
        echo ✅ Backend API is healthy
    ) || (
        echo ❌ Backend API is not responding
    )
    
    curl -s http://localhost:3000 >nul 2>&1 && (
        echo ✅ Frontend is healthy
    ) || (
        echo ❌ Frontend is not responding
    )
    goto end
)

REM Check if production services are running
docker-compose -f docker-compose.prod.yml ps -q >nul 2>&1 && (
    echo 📊 Production services status:
    docker-compose -f docker-compose.prod.yml ps
    echo.
    echo 🔍 Testing production endpoints...
    
    curl -s http://localhost/health >nul 2>&1 && (
        echo ✅ Production environment is healthy
    ) || (
        echo ❌ Production environment is not responding
    )
    goto end
)

echo ❌ No services are currently running
echo 💡 Use 'deploy.bat dev' or 'deploy.bat prod' to start services
goto end

:end
echo.
echo 🎉 Operation completed successfully!
pause
exit /b 0