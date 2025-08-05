#!/bin/bash

# Test script for EduPay API endpoints
# Use this to verify your backend before testing in IBM API Connect

BASE_URL="http://edupay-backend-v2-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com"

echo "🧪 Testing EduPay Backend API Endpoints"
echo "========================================"

echo ""
echo "1. Testing Health Check Endpoint..."
echo "GET $BASE_URL/api/health"
curl -s -w "\nStatus: %{http_code}\n" "$BASE_URL/api/health"

echo ""
echo "2. Testing API Info Endpoint..."
echo "GET $BASE_URL/api/info"
curl -s -w "\nStatus: %{http_code}\n" "$BASE_URL/api/info" | jq '.' 2>/dev/null || curl -s -w "\nStatus: %{http_code}\n" "$BASE_URL/api/info"

echo ""
echo "3. Testing Root Endpoint..."
echo "GET $BASE_URL/"
curl -s -w "\nStatus: %{http_code}\n" "$BASE_URL/" | jq '.' 2>/dev/null || curl -s -w "\nStatus: %{http_code}\n" "$BASE_URL/"

echo ""
echo "4. Testing Create Order Endpoint..."
echo "POST $BASE_URL/api/create-order"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "currency": "INR"}' \
  -w "\nStatus: %{http_code}\n" \
  "$BASE_URL/api/create-order" | jq '.' 2>/dev/null || curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "currency": "INR"}' \
  -w "\nStatus: %{http_code}\n" \
  "$BASE_URL/api/create-order"

echo ""
echo "✅ All endpoint tests completed!"
echo ""
echo "If all endpoints return status 200, your API is ready for IBM API Connect."
echo "If create-order fails, check your Razorpay credentials in OpenShift."
