# 🚀 EduPay Backend Deployment Commands

## 1. Login to OpenShift
```bash
# Login to your OpenShift cluster
oc login --token=<your-token> --server=<your-openshift-server>

# Or login with username/password
oc login <your-openshift-server>
```

## 2. Create New Project (Optional)
```bash
# Create a new project for EduPay
oc new-project edupay-platform

# Or use existing project
oc project <your-project-name>
```

## 3. Deploy Backend from Source
```bash
# Navigate to project directory
cd /Users/yashvigoyal/Downloads/project\ 4

# Create new app from source (Node.js backend)
oc new-app nodejs~. --name=edupay-backend --context-dir=server

# Set environment variables for Razorpay
oc set env deployment/edupay-backend \
  RAZORPAY_KEY_ID=rzp_test_aEVXtHkM2In0aJ \
  RAZORPAY_KEY_SECRET=your_razorpay_secret \
  NODE_ENV=production \
  PORT=8080
```

## 4. Expose the Service
```bash
# Create route to expose the backend
oc expose svc/edupay-backend

# Get the backend URL
oc get route edupay-backend
```

## 5. Check Deployment Status
```bash
# Check if pods are running
oc get pods

# Check deployment status
oc get deployment edupay-backend

# View logs
oc logs deployment/edupay-backend
```

## 6. Get Backend URLs
```bash
# Get the external URL
oc get route edupay-backend -o jsonpath='{.spec.host}'

# Full URL will be something like:
# http://edupay-backend-<project>.apps.<cluster-domain>
```

## 7. Test Backend APIs
```bash
# Test health endpoint
curl http://<backend-url>/api/health

# Test create order endpoint
curl -X POST http://<backend-url>/api/create-order \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000, "currency": "INR"}'

# Test info endpoint
curl http://<backend-url>/api/info
```

## 8. Update Frontend Configuration
After getting the backend URL, update the frontend:

```bash
# Set environment variable for frontend
export VITE_BACKEND_URL=http://<your-backend-url>

# Or create .env file
echo "VITE_BACKEND_URL=http://<your-backend-url>" > .env
```

## Expected Backend URLs:
- **Health Check**: `http://<backend-url>/api/health`
- **Create Order**: `http://<backend-url>/api/create-order` (POST)
- **API Info**: `http://<backend-url>/api/info`
- **Root**: `http://<backend-url>/` (API information)

## 🔧 Troubleshooting:
- If build fails, check: `oc logs bc/edupay-backend`
- If pods crash, check: `oc logs deployment/edupay-backend`
- If route not accessible, check: `oc get route`
