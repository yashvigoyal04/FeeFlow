# 🚀 Quick IBM API Connect Setup Guide

## Current Status
✅ **Backend Deployed**: Your EduPay backend is running on OpenShift  
✅ **API Spec Ready**: OpenAPI 3.0 specification created  
✅ **Deployment Script**: Automated deployment script available  

## 🔗 Your Backend URL
```
http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com
```

## 📋 Prerequisites Checklist

### 1. **IBM API Connect Access**
- [ ] IBM API Connect instance URL
- [ ] Organization name
- [ ] User credentials (username/password or API key)
- [ ] Catalog name (usually "sandbox" for testing)

### 2. **Install API Connect CLI**
```bash
# Download from IBM Support Portal
# https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/tapim_cli_install.html

# Verify installation
apic --version
```

## 🎯 Quick Start Steps

### Step 1: Configure Your Environment
Edit the `deploy-to-apic.sh` file and update these variables:
```bash
APIC_SERVER="https://your-apic-server.com"  # Your API Connect server URL
ORG="your-organization"                     # Your organization name
CATALOG="sandbox"                           # Your catalog name
USERNAME="your-username"                    # Your username
```

### Step 2: Login to API Connect
```bash
# Login to your API Connect instance
apic login --server https://your-apic-server.com
```

### Step 3: Deploy Your API
```bash
# Make the script executable
chmod +x deploy-to-apic.sh

# Run the deployment
./deploy-to-apic.sh
```

## 🔧 Manual Deployment (Alternative)

If you prefer manual deployment:

### 1. **Create API Definition**
```bash
apic create --type api --title "EduPay Backend API" --filename edupay-api-definition.yaml
```

### 2. **Import OpenAPI Spec**
```bash
apic apis:create edupay-api-spec.yaml --server https://your-apic-server.com --organization your-org
```

### 3. **Create Product**
```bash
apic products:create edupay-api-product.yaml --server https://your-apic-server.com --organization your-org
```

### 4. **Publish to Catalog**
```bash
apic products:publish edupay-payment-api:1.0.0 --catalog sandbox --organization your-org --server https://your-apic-server.com
```

## 🧪 Testing Your API

Once deployed, your API will be available through API Connect with:

### **Gateway URL Structure:**
```
https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api/api/health
https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api/api/create-order
```

### **Test Commands:**
```bash
# Health check
curl -X GET "https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api/api/health" \
     -H "X-IBM-Client-Id: your-client-id"

# Create order
curl -X POST "https://your-apic-gateway.com/your-org/sandbox/edupay-backend-api/api/create-order" \
     -H "Content-Type: application/json" \
     -H "X-IBM-Client-Id: your-client-id" \
     -d '{"amount": 100, "currency": "INR"}'
```

## 🔐 Security Features

API Connect will provide:
- **API Key Management**: Client ID/Secret authentication
- **Rate Limiting**: Control API usage
- **OAuth 2.0**: Advanced authentication
- **Analytics**: Monitor API usage
- **Developer Portal**: Self-service API access

## 📊 Next Steps

1. **Configure Security Policies**: Set up authentication and authorization
2. **Set Rate Limits**: Define usage quotas
3. **Enable Analytics**: Monitor API performance
4. **Create Developer Portal**: Allow developers to discover and use your API
5. **Set up Monetization**: If needed, configure billing plans

## 🆘 Troubleshooting

### Common Issues:
- **Login Failed**: Check server URL and credentials
- **API Import Failed**: Validate OpenAPI specification
- **Deployment Failed**: Check organization and catalog names
- **Gateway Not Accessible**: Verify network connectivity

### Support Resources:
- IBM API Connect Documentation
- IBM Support Portal
- API Connect Community Forums

---

**Ready to deploy?** Run `./deploy-to-apic.sh` after configuring your environment variables!
