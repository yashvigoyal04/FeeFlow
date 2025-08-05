#!/bin/bash

# OpenShift Deployment Script for Test/Demo Mode
# This script deploys your Razorpay demo application to OpenShift

set -e

echo "🚀 Starting OpenShift deployment for Razorpay Demo..."

# Configuration
PROJECT_NAME="razorpay-demo"
APP_NAME="razorpay-demo"
IMAGE_NAME="your-username/razorpay-demo"  # Change this to your Docker Hub username
IMAGE_TAG="latest"

# Step 1: Build Docker Image
echo "📦 Building Docker image..."
docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .

# Step 2: Push to Registry
echo "📤 Pushing image to registry..."
echo "Please make sure you're logged in to Docker Hub: docker login"
read -p "Press Enter to continue after logging in to Docker Hub..."
docker push ${IMAGE_NAME}:${IMAGE_TAG}

# Step 3: Login to OpenShift (if not already logged in)
echo "🔐 Checking OpenShift login..."
if ! oc whoami &> /dev/null; then
    echo "Please login to OpenShift first:"
    echo "oc login --token=<your-token> --server=<your-server>"
    exit 1
fi

# Step 4: Create or switch to project
echo "📁 Setting up OpenShift project..."
if oc get project ${PROJECT_NAME} &> /dev/null; then
    echo "Project ${PROJECT_NAME} already exists, switching to it..."
    oc project ${PROJECT_NAME}
else
    echo "Creating new project ${PROJECT_NAME}..."
    oc new-project ${PROJECT_NAME}
fi

# Step 5: Create simple deployment (no secrets needed for demo mode)
echo "🚀 Creating deployment..."
cat <<EOF | oc apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${APP_NAME}
  labels:
    app: ${APP_NAME}
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ${APP_NAME}
  template:
    metadata:
      labels:
        app: ${APP_NAME}
    spec:
      containers:
      - name: ${APP_NAME}
        image: ${IMAGE_NAME}:${IMAGE_TAG}
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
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
  name: ${APP_NAME}-service
  labels:
    app: ${APP_NAME}
spec:
  selector:
    app: ${APP_NAME}
  ports:
  - port: 80
    targetPort: 3000
    protocol: TCP
  type: ClusterIP
---
apiVersion: route.openshift.io/v1
kind: Route
metadata:
  name: ${APP_NAME}-route
  labels:
    app: ${APP_NAME}
spec:
  to:
    kind: Service
    name: ${APP_NAME}-service
  port:
    targetPort: 3000
  tls:
    termination: edge
EOF

# Step 6: Wait for deployment
echo "⏳ Waiting for deployment to be ready..."
oc rollout status deployment/${APP_NAME}

# Step 7: Get the URL
echo "🌐 Getting application URL..."
APP_URL="https://$(oc get route ${APP_NAME}-route -o jsonpath='{.spec.host}')"

echo ""
echo "✅ Deployment completed successfully!"
echo ""
echo "🎉 Your Razorpay Demo application is now available at:"
echo "   ${APP_URL}"
echo ""
echo "📝 Test Payment Details:"
echo "   Test Card: 4111 1111 1111 1111"
echo "   Expiry: Any future date"
echo "   CVV: Any 3 digits"
echo "   Name: Any name"
echo ""
echo "🔧 Useful commands:"
echo "   View pods: oc get pods"
echo "   View logs: oc logs deployment/${APP_NAME}"
echo "   Scale app: oc scale deployment/${APP_NAME} --replicas=2"
echo "   Delete app: oc delete all -l app=${APP_NAME}"
echo ""
