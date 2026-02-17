#!/bin/bash

# Chess Platform Deployment Script
# This script helps deploy the chess platform in various environments

set -e

echo "🏗  Chess Platform Deployment Script"
echo "======================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is required but not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is required but not installed. Please install Docker Compose first."
    exit 1
fi

# Function to show usage
show_usage() {
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  dev        Start development environment"
    echo "  prod       Start production environment"
    echo "  build      Build all Docker images"
    echo "  stop       Stop all services"
    echo "  clean      Remove all containers, images and volumes"
    echo "  logs       Show logs from all services"
    echo "  health     Check health of all services"
    echo ""
    echo "Options:"
    echo "  --build    Force rebuild of Docker images"
    echo "  --detach   Run in background (detached mode)"
    echo ""
}

# Function to check environment file
check_env() {
    if [ ! -f .env ]; then
        echo "⚠️  .env file not found. Creating from .env.example..."
        if [ -f .env.example ]; then
            cp .env.example .env
            echo "✅ .env file created. Please review and update the settings."
        else
            echo "❌ .env.example not found. Please create .env manually."
            exit 1
        fi
    fi
}

# Function to start development environment
start_dev() {
    echo "🚀 Starting development environment..."
    check_env
    
    if [ "$BUILD" = "true" ]; then
        docker-compose down
        docker-compose build
    fi
    
    if [ "$DETACH" = "true" ]; then
        docker-compose up -d
    else
        docker-compose up
    fi
}

# Function to start production environment
start_prod() {
    echo "🚀 Starting production environment..."
    check_env
    
    if [ "$BUILD" = "true" ]; then
        docker-compose -f docker-compose.prod.yml down
        docker-compose -f docker-compose.prod.yml build
    fi
    
    if [ "$DETACH" = "true" ]; then
        docker-compose -f docker-compose.prod.yml up -d
    else
        docker-compose -f docker-compose.prod.yml up
    fi
}

# Function to build images
build_images() {
    echo "🔨 Building Docker images..."
    docker-compose build
    docker-compose -f docker-compose.prod.yml build
    echo "✅ All images built successfully"
}

# Function to stop services
stop_services() {
    echo "🛑 Stopping all services..."
    docker-compose down
    docker-compose -f docker-compose.prod.yml down
    echo "✅ All services stopped"
}

# Function to clean up
clean_up() {
    echo "🧹 Cleaning up Docker resources..."
    
    read -p "Are you sure you want to remove all containers, images, and volumes? [y/N] " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose down -v
        docker-compose -f docker-compose.prod.yml down -v
        docker system prune -af --volumes
        echo "✅ Cleanup completed"
    else
        echo "❌ Cleanup cancelled"
    fi
}

# Function to show logs
show_logs() {
    echo "📋 Showing logs from all services..."
    if [ "$(docker-compose ps -q)" ]; then
        docker-compose logs -f
    elif [ "$(docker-compose -f docker-compose.prod.yml ps -q)" ]; then
        docker-compose -f docker-compose.prod.yml logs -f
    else
        echo "No running services found"
    fi
}

# Function to check health
check_health() {
    echo "🏥 Checking service health..."
    
    # Check if services are running
    if [ "$(docker-compose ps -q)" ]; then
        echo "📊 Development services status:"
        docker-compose ps
        
        # Try to reach the API
        echo ""
        echo "🔍 Testing API endpoints..."
        
        if curl -s http://localhost:5000/health > /dev/null; then
            echo "✅ Backend API is healthy"
        else
            echo "❌ Backend API is not responding"
        fi
        
        if curl -s http://localhost:3000 > /dev/null; then
            echo "✅ Frontend is healthy"
        else
            echo "❌ Frontend is not responding"
        fi
        
    elif [ "$(docker-compose -f docker-compose.prod.yml ps -q)" ]; then
        echo "📊 Production services status:"
        docker-compose -f docker-compose.prod.yml ps
        
        # Test production endpoints
        echo ""
        echo "🔍 Testing production endpoints..."
        
        if curl -s http://localhost/health > /dev/null; then
            echo "✅ Production environment is healthy"
        else
            echo "❌ Production environment is not responding"
        fi
        
    else
        echo "❌ No services are currently running"
        echo "💡 Use './deploy.sh dev' or './deploy.sh prod' to start services"
    fi
}

# Parse command line arguments
COMMAND=""
BUILD=false
DETACH=false

while [[ $# -gt 0 ]]; do
    case $1 in
        dev|prod|build|stop|clean|logs|health)
            COMMAND="$1"
            shift
            ;;
        --build)
            BUILD=true
            shift
            ;;
        --detach)
            DETACH=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            echo "❌ Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Execute command
case $COMMAND in
    dev)
        start_dev
        ;;
    prod)
        start_prod
        ;;
    build)
        build_images
        ;;
    stop)
        stop_services
        ;;
    clean)
        clean_up
        ;;
    logs)
        show_logs
        ;;
    health)
        check_health
        ;;
    "")
        echo "❌ No command specified"
        show_usage
        exit 1
        ;;
    *)
        echo "❌ Unknown command: $COMMAND"
        show_usage
        exit 1
        ;;
esac

echo ""
echo "🎉 Operation completed successfully!"