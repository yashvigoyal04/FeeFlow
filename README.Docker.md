# EduPay Platform - Docker Deployment Guide

This guide explains how to deploy the EduPay Platform using Docker and Docker Compose.

## 🏗️ Architecture

The application consists of two main services:
- **Frontend**: React/Vite application (Port 3000)
- **Backend**: Node.js/Express API server (Port 5001)

## 📋 Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)
- At least 2GB of available RAM
- Ports 3000 and 5001 available

## 🚀 Quick Start

### Option 1: Using the Deployment Script (Recommended)

```bash
# Make the script executable (if not already)
chmod +x docker-deploy.sh

# Run the deployment script
./docker-deploy.sh
```

### Option 2: Manual Docker Compose

```bash
# Build and start all services
docker compose up --build -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

## 🔧 Configuration

### Environment Variables

1. **Backend Configuration**: Update `server/.env` with your Razorpay credentials:
   ```env
   RAZORPAY_KEY_ID=your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   PORT=5001
   ```

2. **Frontend Configuration**: The frontend automatically connects to the backend via Docker networking.

### Custom Configuration

You can customize the deployment by modifying `compose.yaml`:

```yaml
services:
  frontend:
    ports:
      - "8080:5173"  # Change external port
    environment:
      - VITE_API_URL=http://backend:5001
  
  backend:
    ports:
      - "8001:5001"  # Change external port
```

## 📊 Service Management

### Viewing Logs
```bash
# All services
docker compose logs -f

# Frontend only
docker compose logs -f frontend

# Backend only
docker compose logs -f backend
```

### Checking Service Status
```bash
# List running containers
docker ps

# Check service health
docker compose ps
```

### Restarting Services
```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart frontend
docker compose restart backend
```

## 🌐 Accessing the Application

Once deployed, the application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001

## 🛠️ Development Mode

For development with hot reloading:

```bash
# Start in development mode
docker compose -f compose.dev.yaml up --build
```

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port
   lsof -i :3000
   lsof -i :5001
   
   # Kill process or change ports in compose.yaml
   ```

2. **Build Failures**
   ```bash
   # Clean build cache
   docker system prune -a
   
   # Rebuild without cache
   docker compose build --no-cache
   ```

3. **Service Won't Start**
   ```bash
   # Check logs for errors
   docker compose logs [service-name]
   
   # Check container status
   docker compose ps
   ```

### Health Checks

The backend includes health checks. Monitor with:
```bash
docker compose ps
```

## 🚀 Production Deployment

### Cloud Deployment

1. **Build for target platform**:
   ```bash
   # For AMD64 (most cloud providers)
   docker buildx build --platform linux/amd64 -t edupay-frontend .
   docker buildx build --platform linux/amd64 -t edupay-backend ./server
   ```

2. **Push to registry**:
   ```bash
   docker tag edupay-frontend your-registry.com/edupay-frontend:latest
   docker tag edupay-backend your-registry.com/edupay-backend:latest
   
   docker push your-registry.com/edupay-frontend:latest
   docker push your-registry.com/edupay-backend:latest
   ```

### Environment-Specific Configurations

Create environment-specific compose files:
- `compose.prod.yaml` for production
- `compose.staging.yaml` for staging
- `compose.dev.yaml` for development

## 📚 Additional Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker Best Practices](https://docs.docker.com/develop/best-practices/)
- [Node.js Docker Guide](https://docs.docker.com/language/nodejs/)

## 🔒 Security Considerations

- Never commit `.env` files with real credentials
- Use Docker secrets for sensitive data in production
- Regularly update base images for security patches
- Run containers as non-root users (already configured)