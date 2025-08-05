#!/bin/bash

# EduPay Platform - Deployment Test Script
# This script tests if the Docker deployment is working correctly

set -e

echo "🧪 Testing EduPay Platform Docker Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

print_error() {
    echo -e "${RED}[FAIL]${NC} $1"
}

# Test 1: Check if containers are running
print_status "Checking if containers are running..."
if docker ps | grep -q "edupay-frontend" && docker ps | grep -q "edupay-backend"; then
    print_success "✅ Both containers are running"
else
    print_error "❌ Containers are not running. Run './docker-deploy.sh' first"
    exit 1
fi

# Test 2: Check frontend accessibility
print_status "Testing frontend accessibility..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    print_success "✅ Frontend is accessible at http://localhost:3000"
else
    print_error "❌ Frontend is not accessible"
fi

# Test 3: Check backend health
print_status "Testing backend health endpoint..."
if curl -s http://localhost:5001/api/health | grep -q "OK"; then
    print_success "✅ Backend health check passed"
else
    print_error "❌ Backend health check failed"
fi

# Test 4: Check backend API
print_status "Testing backend API endpoint..."
response=$(curl -s -X POST http://localhost:5001/api/create-order \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "currency": "INR"}' \
  -w "%{http_code}")

if echo "$response" | grep -q "200"; then
    print_success "✅ Backend API is working"
else
    print_error "❌ Backend API test failed (this might be due to missing Razorpay credentials)"
fi

# Test 5: Check container health
print_status "Checking container health status..."
docker compose ps --format "table {{.Name}}\t{{.Status}}"

echo ""
echo "🎉 Deployment test completed!"
echo ""
echo "📊 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5001"
echo ""
echo "📝 To view logs: docker compose logs -f"
echo "🛑 To stop: docker compose down"
