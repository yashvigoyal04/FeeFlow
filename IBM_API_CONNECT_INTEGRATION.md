# IBM API Connect Integration for EduPay Platform

## 🎯 Overview

This document provides complete instructions for integrating your EduPay Backend API (deployed on OpenShift) with IBM API Connect for enterprise-grade API management, security, and analytics.

## 🌐 **Browser-Accessible URLs**

### **Current OpenShift Endpoints:**
- **Root API Info**: http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/
- **Health Check**: http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/health
- **API Information**: http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/info

### **Test in Browser:**
1. Open any of the above URLs in your browser
2. You'll see JSON responses with API information
3. The `/api/health` endpoint returns "OK"
4. The `/api/info` endpoint shows detailed API status

## 📁 **Files Created for API Connect Integration**

### 1. **API Specification Files**
- `edupay-api-spec.yaml` - OpenAPI 3.0 specification
- `edupay-api-definition.yaml` - IBM API Connect API definition
- `edupay-api-product.yaml` - API Connect product configuration

### 2. **Deployment Scripts**
- `deploy-to-apic.sh` - Automated deployment script for API Connect

## 🚀 **Integration Steps**

### **Prerequisites**
1. **IBM API Connect Instance**: Access to IBM API Connect (Cloud or On-Premises)
2. **API Connect CLI**: Install the `apic` command-line tool
3. **Credentials**: API Connect server URL, organization, and user credentials

### **Step 1: Install IBM API Connect CLI**
```bash
# Download from IBM Support
# https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/tapim_cli_install.html

# Verify installation
apic --version
```

### **Step 2: Login to API Connect**
```bash
# Replace with your API Connect server URL
apic login --server https://your-apic-server.com

# Set your organization context
apic config:set org=your-organization-name
apic config:set catalog=sandbox
```

### **Step 3: Deploy API to API Connect**
```bash
# Make the deployment script executable
chmod +x deploy-to-apic.sh

# Edit the script to add your server details
nano deploy-to-apic.sh

# Run the deployment
./deploy-to-apic.sh
```

### **Step 4: Manual Deployment (Alternative)**
```bash
# Validate API definition
apic validate edupay-api-definition.yaml

# Create API
apic apis:create edupay-api-definition.yaml --server https://your-apic-server.com --organization your-org

# Create product
apic products:create edupay-api-product.yaml --server https://your-apic-server.com --organization your-org

# Publish to catalog
apic products:publish edupay-api-product.yaml --server https://your-apic-server.com --organization your-org --catalog sandbox
```

## 🔧 **API Connect Configuration**

### **API Plans Available:**
1. **Developer Plan**: 50 calls/hour, 5 calls/minute burst
2. **Default Plan**: 100 calls/hour, 10 calls/minute burst  
3. **Premium Plan**: 1000 calls/hour, 50 calls/minute burst (requires approval)

### **Security Configuration:**
- **Client ID**: Required in header (`X-IBM-Client-Id`)
- **Client Secret**: Optional in header (`X-IBM-Client-Secret`)
- **CORS**: Enabled for web applications

### **Rate Limiting:**
- Configured per plan with burst limits
- Soft limits with graceful degradation
- Monitoring and analytics included

## 📊 **API Endpoints Through API Connect**

Once deployed through API Connect, your endpoints will be available at:
```
https://your-apic-gateway.com/your-org/sandbox/
├── /                    # API root information
├── /api/health         # Health check
├── /api/info          # Detailed API information
└── /api/create-order  # Payment order creation (POST)
```

## 🔐 **Security Features**

### **Authentication:**
- Client ID/Secret authentication
- OAuth 2.0 support (configurable)
- JWT token validation (configurable)

### **Authorization:**
- Role-based access control
- Scope-based permissions
- Custom security policies

### **Additional Security:**
- Rate limiting and throttling
- IP whitelisting/blacklisting
- Request/response transformation
- Data masking and encryption

## 📈 **Analytics and Monitoring**

### **Built-in Analytics:**
- API usage statistics
- Response time monitoring
- Error rate tracking
- Geographic usage patterns

### **Custom Dashboards:**
- Real-time API metrics
- Historical usage trends
- Performance benchmarks
- SLA monitoring

## 🌐 **Developer Portal**

### **Features:**
- Interactive API documentation
- Code samples and SDKs
- API key management
- Usage analytics for developers

### **Customization:**
- Branded developer portal
- Custom documentation
- Community forums
- Support ticketing

## 🧪 **Testing Your API**

### **Using curl:**
```bash
# Health check
curl -H "X-IBM-Client-Id: your-client-id" \
     https://your-apic-gateway.com/your-org/sandbox/api/health

# Create order
curl -X POST \
     -H "Content-Type: application/json" \
     -H "X-IBM-Client-Id: your-client-id" \
     -d '{"amount": 100, "currency": "INR"}' \
     https://your-apic-gateway.com/your-org/sandbox/api/create-order
```

### **Using Postman:**
1. Import the OpenAPI specification (`edupay-api-spec.yaml`)
2. Set up environment variables for API Connect gateway
3. Add required headers (Client-Id, Client-Secret)
4. Test all endpoints

## 🔄 **CI/CD Integration**

### **Automated Deployment:**
```yaml
# Example GitHub Actions workflow
name: Deploy to API Connect
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to API Connect
        run: |
          apic login --server ${{ secrets.APIC_SERVER }} --username ${{ secrets.APIC_USERNAME }} --password ${{ secrets.APIC_PASSWORD }}
          ./deploy-to-apic.sh
```

## 📝 **Configuration Customization**

### **Backend URL Configuration:**
Update the backend URL in `edupay-api-definition.yaml`:
```yaml
x-ibm-configuration:
  properties:
    backend-url:
      value: 'http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com'
```

### **Rate Limit Customization:**
Modify plans in `edupay-api-product.yaml`:
```yaml
plans:
  custom-plan:
    title: Custom Plan
    rate-limits:
      default:
        value: 500/1hour
```

## 🚨 **Troubleshooting**

### **Common Issues:**
1. **Authentication Errors**: Verify client credentials
2. **Rate Limit Exceeded**: Check plan limits and usage
3. **Backend Connectivity**: Ensure OpenShift service is accessible
4. **CORS Issues**: Configure CORS settings in API Connect

### **Debug Commands:**
```bash
# Check API status
apic apis:get edupay-backend-api --server https://your-apic-server.com

# View product details
apic products:get edupay-payment-api --server https://your-apic-server.com

# Check catalog status
apic catalogs:get sandbox --server https://your-apic-server.com
```

## 📞 **Support and Resources**

### **IBM API Connect Documentation:**
- [API Connect Knowledge Center](https://www.ibm.com/support/knowledgecenter/SSMNED_v10)
- [Developer Toolkit](https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/capim_toolkit_overview.html)
- [CLI Reference](https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/rapim_cli_overview.html)

### **EduPay API Support:**
- Backend Health: http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/health
- API Information: http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/info

---

## 🎉 **Next Steps**

1. **Configure IBM API Connect instance** with your organization details
2. **Run the deployment script** to publish your API
3. **Set up developer portal** for API consumers
4. **Configure monitoring and analytics** dashboards
5. **Test the API** through API Connect gateway
6. **Deploy frontend** to consume the managed API

Your EduPay Platform is now ready for enterprise-grade API management with IBM API Connect! 🚀
