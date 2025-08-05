# 🖥️ Complete IBM API Connect Setup - Terminal Commands Only

## Prerequisites
```bash
# Install IBM API Connect CLI
# Download from: https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/tapim_cli_install.html

# Verify installation
apic --version
```

## Step-by-Step Terminal Commands

### 1. **Login to API Connect**
```bash
# Replace with your actual server URL and credentials
apic login --server https://your-apic-server.com --username your-username --password your-password
```

### 2. **Create API from OpenAPI Spec**
```bash
# Create API definition from your existing OpenAPI spec
apic apis:create edupay-api-spec.yaml --server https://your-apic-server.com --organization your-org
```

### 3. **Configure Security Policies**
```bash
# Create security configuration file
cat > security-config.yaml << 'EOF'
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
apic apis:update edupay-backend-api:1.0.0 --server https://your-apic-server.com --organization your-org --security-file security-config.yaml
```

### 4. **Set Rate Limiting**
```bash
# Create rate limit policy
cat > rate-limit-policy.yaml << 'EOF'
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
apic apis:update edupay-backend-api:1.0.0 --server https://your-apic-server.com --organization your-org --assembly-file rate-limit-policy.yaml
```

### 5. **Create Product**
```bash
# Create product definition
cat > product-definition.yaml << 'EOF'
product: 1.0.0
info:
  name: edupay-payment-api
  title: EduPay Payment API Product
  version: 1.0.0
  description: Payment processing API product for EduPay Platform
apis:
  - edupay-backend-api:1.0.0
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
apic products:create product-definition.yaml --server https://your-apic-server.com --organization your-org
```

### 6. **Publish to Catalog**
```bash
# Publish product to sandbox catalog
apic products:publish edupay-payment-api:1.0.0 --catalog sandbox --organization your-org --server https://your-apic-server.com
```

### 7. **Enable Analytics**
```bash
# Enable analytics for monitoring
apic analytics:enable --catalog sandbox --organization your-org --server https://your-apic-server.com
```

### 8. **Create Developer Portal**
```bash
# Check if portal exists
apic portal-services:list --server https://your-apic-server.com --organization your-org

# Create portal if it doesn't exist
apic portal-services:create --server https://your-apic-server.com --organization your-org --catalog sandbox
```

### 9. **Create Test Application**
```bash
# Create test application
cat > test-app.yaml << 'EOF'
name: edupay-test-app
title: EduPay Test Application
description: Test application for EduPay API
EOF

apic apps:create test-app.yaml --server https://your-apic-server.com --organization your-org --catalog sandbox

# Subscribe to product
apic subscriptions:create --product edupay-payment-api:1.0.0 --plan default-plan --app edupay-test-app --server https://your-apic-server.com --organization your-org --catalog sandbox
```

### 10. **Get API Credentials**
```bash
# Get client credentials for testing
apic credentials:list --app edupay-test-app --server https://your-apic-server.com --organization your-org --catalog sandbox --output json

# This will return client_id and client_secret for API testing
```

### 11. **Get Gateway URL**
```bash
# Get the gateway URL for your catalog
apic catalogs:get sandbox --server https://your-apic-server.com --organization your-org --output json | jq -r '.gateway_url'
```

### 12. **Test Your API**
```bash
# Replace with your actual gateway URL, org, and credentials
GATEWAY_URL="https://your-gateway.com"
ORG="your-org"
CLIENT_ID="your-client-id"
CLIENT_SECRET="your-client-secret"

# Test health endpoint
curl -H "X-IBM-Client-Id: $CLIENT_ID" -H "X-IBM-Client-Secret: $CLIENT_SECRET" \
     "$GATEWAY_URL/$ORG/sandbox/edupay-backend-api/api/health"

# Test create-order endpoint
curl -X POST \
     -H "Content-Type: application/json" \
     -H "X-IBM-Client-Id: $CLIENT_ID" \
     -H "X-IBM-Client-Secret: $CLIENT_SECRET" \
     -d '{"amount": 100, "currency": "INR"}' \
     "$GATEWAY_URL/$ORG/sandbox/edupay-backend-api/api/create-order"
```

## 🚀 **One-Command Deployment**

For automated deployment, use the script:
```bash
# Make executable
chmod +x terminal-apic-deploy.sh

# Update configuration variables in the script, then run:
./terminal-apic-deploy.sh
```

## 📊 **Monitoring Commands**

### View API Analytics
```bash
# Get API usage analytics
apic analytics:get --catalog sandbox --organization your-org --server https://your-apic-server.com
```

### List All APIs
```bash
# List all APIs in your organization
apic apis:list --server https://your-apic-server.com --organization your-org
```

### List All Products
```bash
# List all products
apic products:list --server https://your-apic-server.com --organization your-org
```

### View Subscriptions
```bash
# View all subscriptions
apic subscriptions:list --catalog sandbox --organization your-org --server https://your-apic-server.com
```

## 🔧 **Management Commands**

### Update API
```bash
# Update API definition
apic apis:update edupay-backend-api:1.0.0 --server https://your-apic-server.com --organization your-org --file updated-api-spec.yaml
```

### Unpublish Product
```bash
# Unpublish product from catalog
apic products:unpublish edupay-payment-api:1.0.0 --catalog sandbox --organization your-org --server https://your-apic-server.com
```

### Delete API
```bash
# Delete API (use with caution)
apic apis:delete edupay-backend-api:1.0.0 --server https://your-apic-server.com --organization your-org
```

## 🆘 **Troubleshooting Commands**

### Check Login Status
```bash
apic config:get --server https://your-apic-server.com
```

### Validate OpenAPI Spec
```bash
apic validate edupay-api-spec.yaml
```

### View Logs
```bash
# View API Connect logs
apic logs --server https://your-apic-server.com --organization your-org
```

---

**All operations can be performed via terminal!** No GUI required. 🎉
