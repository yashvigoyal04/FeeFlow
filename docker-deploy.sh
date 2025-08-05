#!/bin/bash

# EduPay Platform Docker Deployment Script
# This script builds and deploys the full-stack application using Docker Compose

set -e  # Exit on any error

echo "🚀 Starting EduPay Platform Docker Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose > /dev/null 2>&1 && ! docker compose version > /dev/null 2>&1; then
    print_error "Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

# Determine Docker Compose command
if command -v docker-compose > /dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
else
    DOCKER_COMPOSE="docker compose"
fi

print_status "Using Docker Compose command: $DOCKER_COMPOSE"

# Stop and remove existing containers
print_status "Stopping existing containers..."
$DOCKER_COMPOSE down --remove-orphans

# Remove old images (optional - uncomment if you want to force rebuild)
# print_status "Removing old images..."
# docker rmi edupay-platform-frontend edupay-platform-backend 2>/dev/null || true

# Build and start services
print_status "Building and starting services..."
$DOCKER_COMPOSE up --build -d

# Wait for services to be ready
print_status "Waiting for services to start..."
sleep 10

# Check if services are running
if docker ps | grep -q "edupay-frontend" && docker ps | grep -q "edupay-backend"; then
    print_success "✅ All services are running successfully!"
    echo ""
    echo "🌐 Application URLs:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:5001"
    echo ""
    echo "📊 Container Status:"
    docker ps --filter "name=edupay" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    echo ""
    echo "📝 To view logs:"
    echo "   Frontend: $DOCKER_COMPOSE logs -f frontend"
    echo "   Backend:  $DOCKER_COMPOSE logs -f backend"
    echo "   All:      $DOCKER_COMPOSE logs -f"
    echo ""
    echo "🛑 To stop the application:"
    echo "   $DOCKER_COMPOSE down"
else
    print_error "❌ Some services failed to start. Check the logs:"
    $DOCKER_COMPOSE logs
    exit 1
fi

print_success "🎉 EduPay Platform deployed successfully!"
