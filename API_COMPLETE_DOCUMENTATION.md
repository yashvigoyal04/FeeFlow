# 📚 EduPay API - Complete Technical Documentation

## 🏗️ **Architecture Overview**

### **Technology Stack**
- **Runtime**: Node.js (>=18.0.0)
- **Framework**: Express.js 5.1.0
- **Payment Gateway**: Razorpay 2.9.6
- **Security**: CORS enabled
- **Environment**: dotenv for configuration
- **Deployment**: OpenShift Container Platform

### **Application Structure**
```
server/
├── razorpay.cjs          # Main application file
├── package.json          # Dependencies and scripts
├── .env                  # Environment variables (secured)
├── Dockerfile           # Container configuration
└── node_modules/        # Dependencies
```

## 🔧 **Configuration Details**

### **Environment Variables**
```bash
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_aEVXtHkM2In0aJ    # Test key (default)
RAZORPAY_KEY_SECRET=your_key_secret_here    # Secret key (required)

# Server Configuration
PORT=8080                                   # Default port
NODE_ENV=production                         # Environment mode
```

### **Dependencies**
```json
{
  "express": "^5.1.0",      # Web framework
  "razorpay": "^2.9.6",     # Payment gateway SDK
  "cors": "^2.8.5",         # Cross-origin resource sharing
  "dotenv": "^17.2.0",      # Environment variable loader
  "crypto-js": "^4.2.0"     # Cryptographic utilities
}
```

## 🚀 **Deployment Configuration**

### **OpenShift Deployment**
- **Image**: Red Hat UBI8 Node.js 12
- **Replicas**: 2 instances
- **Resources**: 
  - Memory: 256Mi-512Mi
  - CPU: 250m-500m
- **Health Checks**: Liveness and readiness probes
- **Secrets**: Razorpay credentials stored securely

### **Container Configuration**
```dockerfile
# Base: Node.js runtime
# Port: 8080 (exposed)
# User: Non-root for security
# Health: /api/health endpoint
```

## 📡 **API Endpoints Detailed**

### **1. Root Endpoint**
```http
GET /
```
**Purpose**: API information and status  
**Authentication**: None  
**Response**:
```json
{
  "message": "EduPay Backend API is running!",
  "version": "1.0.0",
  "endpoints": {
    "health": "/api/health",
    "info": "/api/info",
    "createOrder": "/api/create-order (POST)"
  }
}
```

### **2. Health Check**
```http
GET /api/health
```
**Purpose**: Service health monitoring  
**Authentication**: None  
**Response**: `"OK"` (200) or Error (500)  
**Used by**: OpenShift liveness/readiness probes

### **3. API Information**
```http
GET /api/info
```
**Purpose**: Detailed API metadata  
**Authentication**: None  
**Response**:
```json
{
  "name": "EduPay Backend API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "health": "/api/health",
    "createOrder": "/api/create-order (POST)",
    "info": "/api/info"
  },
  "deployment": "OpenShift",
  "timestamp": "2025-07-24T05:26:38.202Z"
}
```

### **4. Create Payment Order**
```http
POST /api/create-order
```
**Purpose**: Create Razorpay payment order  
**Authentication**: None (API key handled internally)  
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "amount": 100,        // Amount in smallest unit (paise for INR)
  "currency": "INR"     // Currency code (ISO 4217)
}
```

**Response (Success)**:
```json
{
  "orderId": "order_QwmxcvRAps6GnB"
}
```

**Response (Error)**:
```json
{
  "error": "Amount and currency required"
}
```

## 🔐 **Security Implementation**

### **CORS Configuration**
- **Enabled**: Cross-origin requests allowed
- **Headers**: Standard CORS headers
- **Methods**: GET, POST, OPTIONS

### **Input Validation**
- **Amount**: Required, numeric, rounded to integer
- **Currency**: Required, string validation
- **Error Handling**: Comprehensive try-catch blocks

### **Razorpay Integration**
- **API Keys**: Stored in environment variables
- **Test Mode**: Using test key by default
- **Receipt Generation**: Timestamp-based unique receipts
- **Payment Capture**: Automatic (payment_capture: 1)

## 🌐 **Network & Access**

### **Current Deployment URL**
```
http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com
```

### **Access Patterns**
- **Direct Access**: Public HTTP endpoint
- **Load Balancing**: OpenShift router handles traffic
- **Scaling**: 2 replica pods for high availability
- **Health Monitoring**: Automatic health checks

### **Port Configuration**
- **Container Port**: 8080
- **Service Port**: 80 (mapped by OpenShift)
- **External Access**: HTTP (port 80)

## 🛠️ **Commands & Operations**

### **Development Commands**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Deploy to OpenShift
npm run openshift
```

### **Docker Commands**
```bash
# Build container
docker build -t edupay-backend .

# Run container
docker run -p 8080:8080 edupay-backend

# Run with environment
docker run -p 8080:8080 -e RAZORPAY_KEY_SECRET=your_secret edupay-backend
```

### **OpenShift Commands**
```bash
# Deploy application
oc apply -f openshift-deployment.yaml

# Check pod status
oc get pods -l app=edupay-platform

# View logs
oc logs -f deployment/edupay-platform

# Scale application
oc scale deployment/edupay-platform --replicas=3
```

## 🧪 **Testing Commands**

### **Health Check**
```bash
curl http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/health
```

### **API Info**
```bash
curl http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/info
```

### **Create Order**
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "currency": "INR"}' \
  http://edupay-backend-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com/api/create-order
```

## 📊 **Monitoring & Logging**

### **Health Monitoring**
- **Endpoint**: `/api/health`
- **Frequency**: Every 30 seconds (OpenShift default)
- **Timeout**: 5 seconds
- **Failure Threshold**: 3 consecutive failures

### **Application Logs**
- **Console Output**: Server startup messages
- **Error Logging**: Razorpay API errors
- **Request Logging**: Not implemented (can be added)

### **Metrics Available**
- **Pod Status**: Running/Pending/Failed
- **Resource Usage**: CPU/Memory consumption
- **Request Count**: Via OpenShift router metrics
- **Response Times**: Via OpenShift monitoring

## 🔄 **Data Flow**

### **Order Creation Flow**
1. **Client Request** → POST /api/create-order
2. **Input Validation** → Amount & currency check
3. **Razorpay API Call** → Create order with options
4. **Response Processing** → Extract order ID
5. **Client Response** → Return order ID or error

### **Error Handling Flow**
1. **Input Validation** → 400 Bad Request
2. **Razorpay API Error** → 500 Internal Server Error
3. **Network Issues** → Connection timeout
4. **Authentication Error** → Invalid API keys

## 🚦 **Status & Availability**

### **Current Status**
- ✅ **Service**: Running and accessible
- ✅ **Health Check**: Responding OK
- ✅ **Order Creation**: Functional with test keys
- ✅ **OpenShift**: Deployed with 2 replicas

### **Dependencies**
- ✅ **Razorpay API**: External service dependency
- ✅ **OpenShift Platform**: Container orchestration
- ✅ **Network Connectivity**: Internet access required

### **Limitations**
- 🔸 **Test Mode**: Using Razorpay test keys
- 🔸 **HTTP Only**: No HTTPS termination (handled by OpenShift)
- 🔸 **No Authentication**: Public API endpoints
- 🔸 **No Rate Limiting**: Unlimited requests (to be added via API Connect)

---

**This API is ready for IBM API Connect integration with all endpoints functional and documented!** 🚀
