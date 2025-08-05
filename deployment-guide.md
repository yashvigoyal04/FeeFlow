# EduPay Platform Deployment Guide

## Docker Containerization

### 1. Build Docker Image
```bash
# Build the Docker image
docker build -t edupay-platform:latest .

# Run locally for testing
docker run -p 3000:3000 edupay-platform:latest
```

### 2. Push to Container Registry
```bash
# Tag for your registry
docker tag edupay-platform:latest your-registry.com/edupay-platform:latest

# Push to registry
docker push your-registry.com/edupay-platform:latest
```

## OpenShift Deployment

### 1. Create Secrets
```bash
# Encode your Razorpay credentials
echo -n "rzp_test_aEVXtHkM2In0aJ" | base64
echo -n "l2QPwYaAWNxmLAZUufULq3ZX" | base64

# Apply the deployment template
oc process -f openshift-deployment.yaml \
  -p IMAGE_NAME=your-registry.com/edupay-platform \
  -p IMAGE_TAG=latest \
  -p RAZORPAY_KEY_ID_BASE64=<base64-encoded-key-id> \
  -p RAZORPAY_KEY_SECRET_BASE64=<base64-encoded-key-secret> \
  | oc apply -f -
```

### 2. Monitor Deployment
```bash
# Check deployment status
oc get pods -l app=edupay-platform

# Check logs
oc logs -f deployment/edupay-platform

# Get route URL
oc get route edupay-platform-route
```

## IBM API Connect Integration

### 1. Import API Definition
1. Login to IBM API Connect Manager
2. Navigate to "Develop" → "APIs and Products"
3. Click "Add" → "API"
4. Select "Import API from file"
5. Upload `ibm-api-connect/edupay-api.yaml`

### 2. Create Product
1. Click "Add" → "Product"
2. Select "Import Product from file"
3. Upload `ibm-api-connect/product.yaml`

### 3. Configure Gateway
1. Set the target URL to your OpenShift route
2. Configure security policies:
   - JWT validation for protected endpoints
   - Rate limiting as per plans
   - CORS policy for web clients

### 4. Publish to Catalog
1. Navigate to "Manage" → "Catalogs"
2. Select your catalog (e.g., "Sandbox")
3. Click "Products" → "Publish"
4. Select your EduPay product and publish

## Environment Variables

### Required Environment Variables
- `NODE_ENV`: production
- `RAZORPAY_KEY_ID`: Your Razorpay key ID
- `RAZORPAY_KEY_SECRET`: Your Razorpay key secret

### Optional Environment Variables
- `PORT`: Application port (default: 3000)
- `API_BASE_URL`: Base URL for API calls

## Health Checks

The application includes health check endpoints:
- `GET /`: Basic health check
- Container health check configured in Dockerfile

## Scaling

### Horizontal Scaling
```bash
# Scale deployment
oc scale deployment edupay-platform --replicas=5
```

### Vertical Scaling
Update resource limits in `openshift-deployment.yaml`:
```yaml
resources:
  requests:
    memory: "512Mi"
    cpu: "500m"
  limits:
    memory: "1Gi"
    cpu: "1000m"
```

## Monitoring

### OpenShift Monitoring
- Use OpenShift built-in monitoring
- Configure alerts for pod failures
- Monitor resource usage

### API Connect Analytics
- View API usage statistics
- Monitor rate limit violations
- Track error rates

## Security Considerations

1. **Secrets Management**: Use OpenShift secrets for sensitive data
2. **Network Policies**: Implement network policies to restrict traffic
3. **HTTPS**: Ensure all traffic is encrypted (configured in route)
4. **API Security**: Use IBM API Connect security policies
5. **Container Security**: Regularly update base images

## Troubleshooting

### Common Issues
1. **Pod not starting**: Check resource limits and secrets
2. **Payment failures**: Verify Razorpay credentials
3. **API Connect issues**: Check gateway configuration and target URL

### Debug Commands
```bash
# Check pod logs
oc logs -f pod/<pod-name>

# Describe pod for events
oc describe pod/<pod-name>

# Check service endpoints
oc get endpoints edupay-platform-service
```