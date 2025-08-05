#!/bin/bash

# Complete IBM API Connect Deployment via Terminal
# This script handles everything from login to full API deployment with security policies

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() { echo -e "${BLUE}[INFO]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Configuration - UPDATE THESE VALUES
APIC_SERVER="https://your-apic-server.com"
APIC_USERNAME="your-username"
APIC_PASSWORD="your-password"
APIC_ORG="your-organization"
APIC_CATALOG="sandbox"

API_NAME="edupay-backend-api"
PRODUCT_NAME="edupay-payment-api"
API_VERSION="1.0.0"
BACKEND_URL="http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com"

echo "🚀 Complete IBM API Connect Deployment via Terminal"
echo "=================================================="

# Step 1: Check CLI Installation
print_status "Checking IBM API Connect CLI installation..."
if ! command -v apic &> /dev/null; then
    print_error "IBM API Connect CLI not found!"
    echo "Install from: https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/tapim_cli_install.html"
    exit 1
fi
print_success "API Connect CLI found: $(apic --version)"

# Step 2: Login to API Connect
print_status "Logging into IBM API Connect..."
if apic login --server "$APIC_SERVER" --username "$APIC_USERNAME" --password "$APIC_PASSWORD"; then
    print_success "Successfully logged into API Connect"
else
    print_error "Login failed. Check your credentials and server URL."
    exit 1
fi

# Step 3: Create API Definition from OpenAPI Spec
print_status "Creating API definition from OpenAPI specification..."
if [ -f "edupay-api-spec.yaml" ]; then
    apic apis:create edupay-api-spec.yaml --server "$APIC_SERVER" --organization "$APIC_ORG"
    print_success "API definition created successfully"
else
    print_error "OpenAPI specification file not found!"
    exit 1
fi

# Step 4: Configure Security Policies via Terminal
print_status "Configuring security policies..."

# Create security definition for API Key
cat > security-config.yaml << EOF
securityDefinitions:
  clientIdHeader:
    type: apiKey
    in: header
    name: X-IBM-Client-Id
  clientSecretHeader:
    type: apiKey
    in: header
    name: X-IBM-Client-Secret
security:
  - clientIdHeader: []
    clientSecretHeader: []
EOF

# Apply security configuration
apic apis:update "$API_NAME:$API_VERSION" --server "$APIC_SERVER" --organization "$APIC_ORG" --security-file security-config.yaml
print_success "Security policies configured"

# Step 5: Set Rate Limiting
print_status "Configuring rate limiting..."

# Create rate limit policy
cat > rate-limit-policy.yaml << EOF
assembly:
  execute:
    - rate-limit:
        version: 2.0.0
        title: rate-limit
        rate-limit:
          - operation: '*'
            limit: 100
            interval: 60
            time-unit: second
EOF

# Apply rate limiting
apic apis:update "$API_NAME:$API_VERSION" --server "$APIC_SERVER" --organization "$APIC_ORG" --assembly-file rate-limit-policy.yaml
print_success "Rate limiting configured (100 requests/minute)"

# Step 6: Create Product
print_status "Creating API product..."

# Generate product definition
cat > product-definition.yaml << EOF
product: 1.0.0
info:
  name: $PRODUCT_NAME
  title: EduPay Payment API Product
  version: $API_VERSION
  description: Payment processing API product for EduPay Platform
apis:
  - $API_NAME:$API_VERSION
plans:
  default-plan:
    title: Default Plan
    description: Default plan with rate limiting
    approval: false
    rate-limits:
      default:
        value: 100/1hour
visibility:
  view:
    type: public
  subscribe:
    type: authenticated
EOF

# Create the product
apic products:create product-definition.yaml --server "$APIC_SERVER" --organization "$APIC_ORG"
print_success "API product created"

# Step 7: Publish to Catalog
print_status "Publishing product to catalog..."
apic products:publish "$PRODUCT_NAME:$API_VERSION" --catalog "$APIC_CATALOG" --organization "$APIC_ORG" --server "$APIC_SERVER"
print_success "Product published to $APIC_CATALOG catalog"

# Step 8: Enable Analytics
print_status "Enabling analytics..."
apic analytics:enable --catalog "$APIC_CATALOG" --organization "$APIC_ORG" --server "$APIC_SERVER"
print_success "Analytics enabled"

# Step 9: Create Developer Portal (if not exists)
print_status "Setting up developer portal..."
if apic portal-services:list --server "$APIC_SERVER" --organization "$APIC_ORG" | grep -q "portal"; then
    print_success "Developer portal already exists"
else
    apic portal-services:create --server "$APIC_SERVER" --organization "$APIC_ORG" --catalog "$APIC_CATALOG"
    print_success "Developer portal created"
fi

# Step 10: Create Test Application and Get Credentials
print_status "Creating test application for API testing..."

# Create application
cat > test-app.yaml << EOF
name: edupay-test-app
title: EduPay Test Application
description: Test application for EduPay API
EOF

apic apps:create test-app.yaml --server "$APIC_SERVER" --organization "$APIC_ORG" --catalog "$APIC_CATALOG"

# Subscribe to product
apic subscriptions:create --product "$PRODUCT_NAME:$API_VERSION" --plan "default-plan" --app "edupay-test-app" --server "$APIC_SERVER" --organization "$APIC_ORG" --catalog "$APIC_CATALOG"

# Get credentials
CREDENTIALS=$(apic credentials:list --app "edupay-test-app" --server "$APIC_SERVER" --organization "$APIC_ORG" --catalog "$APIC_CATALOG" --output json)
CLIENT_ID=$(echo "$CREDENTIALS" | jq -r '.results[0].client_id')
CLIENT_SECRET=$(echo "$CREDENTIALS" | jq -r '.results[0].client_secret')

print_success "Test application created with credentials"

# Step 11: Get Gateway URL
print_status "Retrieving gateway URL..."
GATEWAY_INFO=$(apic catalogs:get "$APIC_CATALOG" --server "$APIC_SERVER" --organization "$APIC_ORG" --output json)
GATEWAY_URL=$(echo "$GATEWAY_INFO" | jq -r '.gateway_url')

print_success "Gateway URL retrieved: $GATEWAY_URL"

# Step 12: Test the Deployed API
print_status "Testing deployed API..."

echo ""
echo "🧪 Testing API through API Connect Gateway..."

# Test health endpoint
echo "Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s -H "X-IBM-Client-Id: $CLIENT_ID" -H "X-IBM-Client-Secret: $CLIENT_SECRET" "$GATEWAY_URL/$APIC_ORG/$APIC_CATALOG/$API_NAME/api/health")
echo "Health Response: $HEALTH_RESPONSE"

# Test create-order endpoint
echo "Testing create-order endpoint..."
ORDER_RESPONSE=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "X-IBM-Client-Id: $CLIENT_ID" \
    -H "X-IBM-Client-Secret: $CLIENT_SECRET" \
    -d '{"amount": 100, "currency": "INR"}' \
    "$GATEWAY_URL/$APIC_ORG/$APIC_CATALOG/$API_NAME/api/create-order")
echo "Order Response: $ORDER_RESPONSE"

# Step 13: Display Summary
echo ""
echo "🎉 DEPLOYMENT COMPLETE!"
echo "======================"
print_success "Your EduPay API is now fully deployed on IBM API Connect"

echo ""
echo "📋 Deployment Summary:"
echo "- API Name: $API_NAME"
echo "- Product: $PRODUCT_NAME"
echo "- Version: $API_VERSION"
echo "- Catalog: $APIC_CATALOG"
echo "- Gateway URL: $GATEWAY_URL"
echo "- Client ID: $CLIENT_ID"
echo "- Client Secret: $CLIENT_SECRET"

echo ""
echo "🔗 API Endpoints (via Gateway):"
echo "- Health: $GATEWAY_URL/$APIC_ORG/$APIC_CATALOG/$API_NAME/api/health"
echo "- Create Order: $GATEWAY_URL/$APIC_ORG/$APIC_CATALOG/$API_NAME/api/create-order"

echo ""
echo "🔐 Security Features Enabled:"
echo "- API Key Authentication (Client ID + Secret)"
echo "- Rate Limiting (100 requests/hour)"
echo "- Analytics and Monitoring"

echo ""
echo "🌐 Developer Portal:"
echo "- Access your developer portal through the API Connect management console"
echo "- Developers can discover and subscribe to your API"

echo ""
echo "📊 Next Steps:"
echo "1. Access API Connect management console for advanced configuration"
echo "2. Customize developer portal branding"
echo "3. Set up additional security policies if needed"
echo "4. Monitor API usage through analytics dashboard"
echo "5. Configure monetization plans if required"

# Cleanup temporary files
rm -f security-config.yaml rate-limit-policy.yaml product-definition.yaml test-app.yaml

print_success "Deployment script completed successfully!"
