#!/bin/bash

# IBM API Connect Deployment Script for EduPay Backend API
# This script deploys the EduPay API to IBM API Connect

set -e

echo "🚀 Starting IBM API Connect deployment for EduPay Backend API..."

# Configuration
API_NAME="edupay-backend-api"
PRODUCT_NAME="edupay-payment-api"
VERSION="1.0.0"
CATALOG="sandbox"  # Change to your catalog name
ORG="your-org"     # Change to your organization name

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

# Check if apic CLI is installed
if ! command -v apic &> /dev/null; then
    print_error "IBM API Connect CLI (apic) is not installed."
    print_status "Please install it from: https://www.ibm.com/support/knowledgecenter/SSMNED_v10/com.ibm.apic.toolkit.doc/tapim_cli_install.html"
    exit 1
fi

print_success "IBM API Connect CLI found"

# Check if user is logged in
if ! apic me 2>/dev/null; then
    print_warning "Not logged in to IBM API Connect"
    print_status "Please log in first:"
    echo "apic login --server <your-apic-server>"
    exit 1
fi

print_success "Already logged in to IBM API Connect"

# Validate API definition
print_status "Validating API definition..."
if apic validate edupay-api-definition.yaml; then
    print_success "API definition is valid"
else
    print_error "API definition validation failed"
    exit 1
fi

# Validate product definition
print_status "Validating product definition..."
if apic validate edupay-api-product.yaml; then
    print_success "Product definition is valid"
else
    print_error "Product definition validation failed"
    exit 1
fi

# Create or update API
print_status "Publishing API to IBM API Connect..."
if apic apis:create edupay-api-definition.yaml --server <your-apic-server> --organization $ORG; then
    print_success "API created/updated successfully"
else
    print_warning "API might already exist, trying to update..."
    if apic apis:update edupay-api-definition.yaml --server <your-apic-server> --organization $ORG; then
        print_success "API updated successfully"
    else
        print_error "Failed to create or update API"
        exit 1
    fi
fi

# Create or update product
print_status "Publishing product to IBM API Connect..."
if apic products:create edupay-api-product.yaml --server <your-apic-server> --organization $ORG; then
    print_success "Product created successfully"
else
    print_warning "Product might already exist, trying to update..."
    if apic products:update edupay-api-product.yaml --server <your-apic-server> --organization $ORG; then
        print_success "Product updated successfully"
    else
        print_error "Failed to create or update product"
        exit 1
    fi
fi

# Publish to catalog
print_status "Publishing to catalog: $CATALOG..."
if apic products:publish edupay-api-product.yaml --server <your-apic-server> --organization $ORG --catalog $CATALOG; then
    print_success "Product published to catalog successfully"
else
    print_error "Failed to publish product to catalog"
    exit 1
fi

print_success "🎉 EduPay API successfully deployed to IBM API Connect!"
print_status "Next steps:"
echo "1. Configure security policies in API Connect Manager"
echo "2. Set up analytics and monitoring"
echo "3. Configure developer portal"
echo "4. Test the API endpoints"
echo ""
print_status "API Endpoints available through API Connect:"
echo "- Health Check: /api/health"
echo "- API Info: /api/info"
echo "- Create Order: /api/create-order"
echo ""
print_status "Access your API Connect Manager to configure additional settings."
