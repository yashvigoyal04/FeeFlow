# OpenShift Deployment Guide - Test/Demo Mode

This guide will help you deploy your Razorpay test/demo application to Red Hat OpenShift.

## Prerequisites

- OpenShift CLI (`oc`) installed
- Docker installed
- Access to an OpenShift cluster
- Access to a container registry (Docker Hub, Quay.io, etc.)

## Step 1: Build and Push Docker Image

### 1.1 Build the Docker Image
```bash
# Navigate to your project directory
cd "/Users/yashvigoyal/Downloads/project 4"

# Build the Docker image
docker build -t your-username/razorpay-demo:latest .
```

### 1.2 Push to Container Registry
```bash
# Login to your container registry (example with Docker Hub)
docker login

# Push the image
docker push your-username/razorpay-demo:latest
```

## Step 2: Login to OpenShift

```bash
# Login to your OpenShift cluster
oc login --token=<your-token> --server=<your-openshift-server>

# Create a new project (optional)
oc new-project razorpay-demo
```

## Step 3: Create OpenShift Deployment

### 3.1 Create Deployment YAML
Create a file called `openshift-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: razorpay-demo
  labels:
    app: razorpay-demo
spec:
  replicas: 1
  selector:
    matchLabels:
      app: razorpay-demo
  template:
    metadata:
      labels:
        app: razorpay-demo
    spec:
      containers:
      - name: razorpay-demo
        image: your-username/razorpay-demo:latest
        ports:
        - containerPort: 3000
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: razorpay-demo-service
  labels:
    app: razorpay-demo
spec:
  selector:
    app: razorpay-demo
  ports:
  - port: 80
    targetPort: 3000
    protocol: TCP
  type: ClusterIP
---
apiVersion: route.openshift.io/v1
kind: Route
metadata:
  name: razorpay-demo-route
  labels:
    app: razorpay-demo
spec:
  to:
    kind: Service
    name: razorpay-demo-service
  port:
    targetPort: 3000
  tls:
    termination: edge
```

### 3.2 Apply the Deployment
```bash
# Apply the deployment configuration
oc apply -f openshift-deployment.yaml
```

## Step 4: Verify Deployment

### 4.1 Check Pod Status
```bash
# Check if pods are running
oc get pods

# Check pod logs if needed
oc logs deployment/razorpay-demo
```

### 4.2 Get Application URL
```bash
# Get the route URL
oc get route razorpay-demo-route

# Or get the full URL
echo "https://$(oc get route razorpay-demo-route -o jsonpath='{.spec.host}')"
```

## Step 5: Test Your Application

1. Open the URL from Step 4.2 in your browser
2. Navigate to the payment section
3. Try making a test payment using Razorpay's test cards:
   - **Test Card Number**: 4111 1111 1111 1111
   - **Expiry**: Any future date
   - **CVV**: Any 3 digits
   - **Name**: Any name

## Troubleshooting

### If Pods Are Not Starting
```bash
# Check pod events
oc describe pod <pod-name>

# Check deployment events
oc describe deployment razorpay-demo
```

### If Application Is Not Accessible
```bash
# Check service
oc get svc razorpay-demo-service

# Check route
oc describe route razorpay-demo-route
```

### Update Deployment
```bash
# If you need to update the image
oc set image deployment/razorpay-demo razorpay-demo=your-username/razorpay-demo:new-tag

# Or edit the deployment directly
oc edit deployment razorpay-demo
```

## Scaling Your Application

```bash
# Scale up to 3 replicas
oc scale deployment razorpay-demo --replicas=3

# Scale down to 1 replica
oc scale deployment razorpay-demo --replicas=1
```

## Clean Up

```bash
# Delete all resources
oc delete -f openshift-deployment.yaml

# Or delete the entire project
oc delete project razorpay-demo
```

## Important Notes for Test/Demo Mode

1. **No Backend Required**: Since you're using test/demo mode, you don't need to deploy the backend server.
2. **Test Keys Only**: Make sure your application uses Razorpay test keys only.
3. **No Real Payments**: All payments will be simulated - no real money will be processed.
4. **SSL/HTTPS**: OpenShift routes provide HTTPS by default, which is required for Razorpay.

## Next Steps

- Monitor your application using OpenShift's built-in monitoring tools
- Set up health checks for better reliability
- Configure resource limits based on your usage
- Consider setting up CI/CD pipelines for automated deployments

Your Razorpay demo application should now be accessible to users for testing payment flows!
