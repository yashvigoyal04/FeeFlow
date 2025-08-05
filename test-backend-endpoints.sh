#!/bin/bash

# Test EduPay Backend Endpoints
set -e

# Get the backend route
BACKEND_ROUTE=$(oc get route edupay-backend-route -o jsonpath='{.spec.host}' 2>/dev/null || echo "")

if [ -z "$BACKEND_ROUTE" ]; then
    echo "❌ Backend route not found. Make sure the backend is deployed."
    exit 1
fi

BACKEND_URL="https://$BACKEND_ROUTE"

echo "🧪 Testing EduPay Backend Endpoints"
echo "===================================="
echo "Backend URL: $BACKEND_URL"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo -e "${BLUE}Testing:${NC} $description"
    echo "Endpoint: $method $endpoint"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$endpoint" || echo "000")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$endpoint" || echo "000")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -eq 200 ]; then
        echo -e "${GREEN}✅ SUCCESS${NC} (HTTP $http_code)"
        echo "Response: $body"
    else
        echo -e "${RED}❌ FAILED${NC} (HTTP $http_code)"
        echo "Response: $body"
    fi
    echo ""
}

# Test all endpoints
test_endpoint "GET" "$BACKEND_URL/" "" "Root endpoint"
test_endpoint "GET" "$BACKEND_URL/api/health" "" "Health check"
test_endpoint "GET" "$BACKEND_URL/api/info" "" "API info"
test_endpoint "POST" "$BACKEND_URL/api/create-order" '{"amount": 50000, "currency": "INR"}' "Create Razorpay order"

echo "🏁 Backend endpoint testing completed!"
echo ""
echo "📋 All Available Endpoints:"
echo "=========================="
echo "• GET  $BACKEND_URL/"
echo "• GET  $BACKEND_URL/api/health"
echo "• GET  $BACKEND_URL/api/info"
echo "• POST $BACKEND_URL/api/create-order"
echo ""
echo "💡 You can use these endpoints in your frontend or API testing tools."
