#!/bin/bash

# EduPay Backend OpenShift Deployment Script
set -e

echo "🚀 Starting EduPay Backend deployment to OpenShift..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if oc CLI is available
if ! command -v oc &> /dev/null; then
    print_error "OpenShift CLI (oc) is not installed or not in PATH"
    exit 1
fi

# Check if logged into OpenShift
if ! oc whoami &> /dev/null; then
    print_error "Not logged into OpenShift. Please run 'oc login' first"
    exit 1
fi

print_status "Logged in as: $(oc whoami)"
print_status "Current project: $(oc project -q)"

# Build backend Docker image
print_status "Building backend Docker image..."
cd server

# Create new build if it doesn't exist
oc new-build --strategy docker --binary --name edupay-backend || true

# Start the build
print_status "Starting build from current directory..."
oc start-build edupay-backend --from-dir=. --follow

print_success "Backend image built successfully"

# Deploy backend
print_status "Deploying backend..."
cd ..
oc apply -f openshift-backend-deployment.yaml

# Wait for backend to be ready
print_status "Waiting for backend deployment to be ready..."
oc rollout status deployment/edupay-backend --timeout=300s

# Get backend route
BACKEND_ROUTE=$(oc get route edupay-backend-route -o jsonpath='{.spec.host}' 2>/dev/null || echo "Not found")

print_success "Backend deployment completed successfully!"
echo ""
echo "📋 BACKEND DEPLOYMENT SUMMARY:"
echo "=============================="
echo ""
echo "🔗 Backend URL: https://$BACKEND_ROUTE"
echo ""
echo "🔧 API Endpoints:"
echo "   Health Check: https://$BACKEND_ROUTE/api/health"
echo "   API Info:     https://$BACKEND_ROUTE/api/info"  
echo "   Create Order: https://$BACKEND_ROUTE/api/create-order (POST)"
echo "   Root:         https://$BACKEND_ROUTE/"
echo ""
echo "📊 Backend Pods Status:"
oc get pods -l app=edupay-backend
echo ""
echo "🔍 Backend Service:"
oc get svc edupay-backend-service
echo ""
echo "🌐 Backend Route:"
oc get route edupay-backend-route
echo ""
echo "🎉 Backend is now running on OpenShift!"
echo "   Test the health endpoint: curl https://$BACKEND_ROUTE/api/health"
