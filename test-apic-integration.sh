#!/bin/bash

# Test script for IBM API Connect integration
# This script tests both direct backend access and API Connect gateway access

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

# Configuration
BACKEND_URL="http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com"
APIC_GATEWAY_URL="${APIC_GATEWAY_URL:-https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api}"
CLIENT_ID="${CLIENT_ID:-your-client-id}"

echo "🧪 Testing EduPay API Integration"
echo "=================================="

# Test 1: Direct Backend Access
print_status "Testing direct backend access..."

echo "1. Testing root endpoint..."
if curl -s -f "$BACKEND_URL/" > /dev/null; then
    print_success "Root endpoint accessible"
    curl -s "$BACKEND_URL/" | jq . 2>/dev/null || curl -s "$BACKEND_URL/"
else
    print_error "Root endpoint not accessible"
fi

echo ""
echo "2. Testing health endpoint..."
if curl -s -f "$BACKEND_URL/api/health" > /dev/null; then
    print_success "Health endpoint accessible"
    curl -s "$BACKEND_URL/api/health" | jq . 2>/dev/null || curl -s "$BACKEND_URL/api/health"
else
    print_error "Health endpoint not accessible"
fi

echo ""
echo "3. Testing info endpoint..."
if curl -s -f "$BACKEND_URL/api/info" > /dev/null; then
    print_success "Info endpoint accessible"
    curl -s "$BACKEND_URL/api/info" | jq . 2>/dev/null || curl -s "$BACKEND_URL/api/info"
else
    print_warning "Info endpoint not accessible (this is optional)"
fi

echo ""
echo "4. Testing create-order endpoint..."
ORDER_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"amount": 100, "currency": "INR"}' \
    "$BACKEND_URL/api/create-order" 2>/dev/null || echo "ERROR")

if [[ "$ORDER_RESPONSE" != "ERROR" ]]; then
    print_success "Create-order endpoint accessible"
    echo "$ORDER_RESPONSE" | jq . 2>/dev/null || echo "$ORDER_RESPONSE"
else
    print_warning "Create-order endpoint test failed (may require valid Razorpay config)"
fi

echo ""
echo "=================================="
print_status "Direct backend tests completed"

# Test 2: API Connect Gateway Access (if configured)
if [[ "$APIC_GATEWAY_URL" != "https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api" ]] && [[ "$CLIENT_ID" != "your-client-id" ]]; then
    echo ""
    print_status "Testing API Connect gateway access..."
    
    echo "1. Testing gateway health endpoint..."
    if curl -s -f -H "X-IBM-Client-Id: $CLIENT_ID" "$APIC_GATEWAY_URL/api/health" > /dev/null; then
        print_success "Gateway health endpoint accessible"
        curl -s -H "X-IBM-Client-Id: $CLIENT_ID" "$APIC_GATEWAY_URL/api/health" | jq . 2>/dev/null || curl -s -H "X-IBM-Client-Id: $CLIENT_ID" "$APIC_GATEWAY_URL/api/health"
    else
        print_error "Gateway health endpoint not accessible"
    fi
    
    echo ""
    echo "2. Testing gateway create-order endpoint..."
    GATEWAY_ORDER_RESPONSE=$(curl -s -X POST \
        -H "Content-Type: application/json" \
        -H "X-IBM-Client-Id: $CLIENT_ID" \
        -d '{"amount": 100, "currency": "INR"}' \
        "$APIC_GATEWAY_URL/api/create-order" 2>/dev/null || echo "ERROR")
    
    if [[ "$GATEWAY_ORDER_RESPONSE" != "ERROR" ]]; then
        print_success "Gateway create-order endpoint accessible"
        echo "$GATEWAY_ORDER_RESPONSE" | jq . 2>/dev/null || echo "$GATEWAY_ORDER_RESPONSE"
    else
        print_warning "Gateway create-order endpoint test failed"
    fi
else
    print_warning "API Connect gateway not configured. Update APIC_GATEWAY_URL and CLIENT_ID to test gateway access."
fi

echo ""
echo "=================================="
print_success "Integration testing completed!"

echo ""
echo "📋 Summary:"
echo "- Backend URL: $BACKEND_URL"
echo "- Gateway URL: $APIC_GATEWAY_URL"
echo "- Client ID: $CLIENT_ID"

echo ""
echo "🔗 Quick Links:"
echo "- Health: $BACKEND_URL/api/health"
echo "- Info: $BACKEND_URL/api/info"
echo "- API Spec: ./edupay-api-spec.yaml"
echo "- Deployment Guide: ./QUICK_APIC_SETUP.md"
