#!/bin/bash

# EduPay Platform OpenShift Deployment Script
# This script deploys both frontend and backend to OpenShift

set -e

echo "🚀 Starting EduPay Platform deployment to OpenShift..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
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

# Create project if it doesn't exist
PROJECT_NAME="edupay-platform"
if ! oc get project $PROJECT_NAME &> /dev/null; then
    print_status "Creating project: $PROJECT_NAME"
    oc new-project $PROJECT_NAME --description="EduPay Student Fee Payment Platform" --display-name="EduPay Platform"
else
    print_status "Using existing project: $PROJECT_NAME"
    oc project $PROJECT_NAME
fi

# Build and deploy backend
print_status "Building backend Docker image..."
cd server
oc new-build --strategy docker --binary --name edupay-backend || true
oc start-build edupay-backend --from-dir=. --follow

print_success "Backend image built successfully"

# Deploy backend
print_status "Deploying backend..."
cd ..
oc apply -f openshift-backend-deployment.yaml

# Wait for backend to be ready
print_status "Waiting for backend deployment to be ready..."
oc rollout status deployment/edupay-backend --timeout=300s

# Build and deploy frontend
print_status "Building frontend..."
npm install
npm run build

print_status "Building frontend Docker image..."
oc new-build --strategy docker --binary --name edupay-frontend || true
oc start-build edupay-frontend --from-dir=. --follow

print_success "Frontend image built successfully"

# Deploy frontend
print_status "Deploying frontend..."
oc apply -f openshift-frontend-deployment.yaml

# Wait for frontend to be ready
print_status "Waiting for frontend deployment to be ready..."
oc rollout status deployment/edupay-frontend --timeout=300s

# Get routes
print_success "Deployment completed successfully!"
echo ""
echo "📋 DEPLOYMENT SUMMARY:"
echo "======================"

BACKEND_ROUTE=$(oc get route edupay-backend-route -o jsonpath='{.spec.host}' 2>/dev/null || echo "Not found")
FRONTEND_ROUTE=$(oc get route edupay-frontend-route -o jsonpath='{.spec.host}' 2>/dev/null || echo "Not found")

echo "🔗 Application URLs:"
echo "   Frontend: https://$FRONTEND_ROUTE"
echo "   Backend:  https://$BACKEND_ROUTE"
echo ""

echo "🔧 Backend API Endpoints:"
echo "   Health Check: https://$BACKEND_ROUTE/api/health"
echo "   API Info:     https://$BACKEND_ROUTE/api/info"
echo "   Create Order: https://$BACKEND_ROUTE/api/create-order (POST)"
echo "   Root:         https://$BACKEND_ROUTE/"
echo ""

echo "📊 Deployment Status:"
oc get pods -l app=edupay-backend
oc get pods -l app=edupay-frontend
echo ""

echo "🎉 EduPay Platform deployed successfully to OpenShift!"
echo "   You can now access your application at: https://$FRONTEND_ROUTE"
