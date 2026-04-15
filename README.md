# ⬡ ShopCloud — Cloud-Native E-Commerce Platform

> A production-ready, containerized product management application built with **Node.js**, **Express**, **MongoDB**, deployed via **Docker**, **Jenkins CI/CD**, and **Kubernetes**.

---

## 📁 Project Structure

```
shopcloud/
├── src/
│   ├── server.js                  # Express app entry point
│   ├── config/
│   │   └── db.js                  # Mongoose connection
│   ├── models/
│   │   └── Product.js             # Product schema
│   ├── routes/
│   │   ├── productRoutes.js       # REST API routes
│   │   └── healthRoutes.js        # /health endpoint
│   └── middleware/
│       ├── errorHandler.js        # Centralized error handling
│       └── logger.js              # Morgan HTTP logger
├── public/
│   ├── index.html                 # Frontend SPA
│   ├── css/style.css              # Styles
│   └── js/app.js                  # Frontend JS
├── k8s/
│   ├── app-deployment.yaml        # App Deployment + NodePort Service
│   └── mongodb-deployment.yaml    # MongoDB Deployment + ClusterIP Service
├── Dockerfile                     # Multi-stage production Docker build
├── Jenkinsfile                    # CI/CD pipeline (6 stages)
├── .env.example                   # Environment variable template
├── .dockerignore
├── .gitignore
└── package.json
```

---

## 🔌 REST API Reference

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | `/api/products`           | List all products        |
| GET    | `/api/products?search=x`  | Search by name           |
| GET    | `/api/products/:id`       | Get single product       |
| POST   | `/api/products`           | Create new product       |
| PUT    | `/api/products/:id`       | Update product           |
| DELETE | `/api/products/:id`       | Delete product           |
| POST   | `/api/products/seed/run`  | Seed sample data (dev)   |
| GET    | `/health`                 | Health check (K8s probe) |

### Sample Product Payload
```json
{
  "name": "Wireless Headphones",
  "price": 4999,
  "quantity": 50,
  "category": "Electronics",
  "description": "Premium over-ear headphones with 30hr battery.",
  "imageUrl": "https://placehold.co/400x300?text=Headphones"
}
```

---

## 🖥️ Run Locally

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally or a MongoDB Atlas URI

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/yourusername/shopcloud.git
cd shopcloud

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env: set MONGO_URI=mongodb://localhost:27017/shopcloud

# 4. Start the app
npm start
# Dev mode with auto-reload:
npm run dev

# 5. Open browser
open http://localhost:6000

# 6. Seed sample data (optional)
curl -X POST http://localhost:6000/api/products/seed/run

# 7. Health check
curl http://localhost:6000/health
```

---

## 🐳 Docker

### Build & Run

```bash
# Build image
docker build -t shopcloud:latest .

# Run with local MongoDB
docker run -d \
  --name shopcloud \
  -p 6000:6000 \
  -e MONGO_URI=mongodb://host.docker.internal:27017/shopcloud \
  -e NODE_ENV=production \
  shopcloud:latest

# Open browser
open http://localhost:6000

# View logs
docker logs -f shopcloud

# Stop & remove
docker stop shopcloud && docker rm shopcloud
```

### Docker Compose (app + MongoDB together)

```bash
# docker-compose.yml (create this file)
# version: '3.8'
# services:
#   mongo:
#     image: mongo:7.0
#     volumes: [mongo_data:/data/db]
#   app:
#     build: .
#     ports: ["6000:6000"]
#     environment:
#       MONGO_URI: mongodb://mongo:27017/shopcloud
#     depends_on: [mongo]
# volumes:
#   mongo_data:

docker compose up --build -d
docker compose down
```

---

## 🏗️ Jenkins CI/CD Setup

### Prerequisites
- Jenkins with Docker and kubectl installed on the agent
- DockerHub account

### Jenkins Configuration

1. **Create credentials** in Jenkins → Manage Jenkins → Credentials:
   - Kind: `Username with password`
   - ID: `dockerhub-credentials`
   - Username: your DockerHub username
   - Password: your DockerHub access token

2. **Create Pipeline job** in Jenkins:
   - New Item → Pipeline
   - Pipeline → Definition: `Pipeline script from SCM`
   - SCM: Git → your repo URL
   - Script Path: `Jenkinsfile`

4. **Run the pipeline** — 6 stages will execute:
   ```
   Clone → Install → Build → Docker Build → Docker Push → Deploy
   ```

---

## ☸️ Kubernetes Deployment

### Prerequisites
- Running Kubernetes cluster (Minikube, Kind, or cloud)
- `kubectl` configured
- DockerHub image pushed

### Deploy

```bash
# 1. Deploy MongoDB first
kubectl apply -f k8s/mongodb-deployment.yaml

# Wait for MongoDB to be ready
kubectl rollout status deployment/mongodb

# 3. Deploy the application
kubectl apply -f k8s/app-deployment.yaml

# Wait for app rollout
kubectl rollout status deployment/shopcloud

# 4. Verify everything is running
kubectl get pods
kubectl get services
kubectl get deployments
```

### Access the Application

```bash
# Minikube
minikube service shopcloud-service --url
# Returns: http://<minikube-ip>:30080

# Standard Kubernetes (get node IP)
kubectl get nodes -o wide
# Access: http://<NodeIP>:30080

# Port-forward (alternative)
kubectl port-forward service/shopcloud-service 8080:80
# Access: http://localhost:8080
```

### Useful kubectl Commands

```bash
# Check pod logs
kubectl logs -f deployment/shopcloud
kubectl logs -f deployment/mongodb

# Describe pods (debug events)
kubectl describe pod -l app=shopcloud
kubectl describe pod -l app=mongodb

# Health check
kubectl exec -it deployment/shopcloud -- wget -qO- http://localhost:6000/health

# Scale replicas
kubectl scale deployment shopcloud --replicas=3

# Rolling update (new image)
kubectl set image deployment/shopcloud shopcloud=shopcloudapp/shopcloud:v2

# Check rollout history
kubectl rollout history deployment/shopcloud

# Rollback
kubectl rollout undo deployment/shopcloud

# Delete all resources
kubectl delete -f k8s/
```

---

## 🧪 Sample cURL Commands

```bash
BASE=http://localhost:6000

# Get all products
curl $BASE/api/products | jq

# Add a product
curl -s -X POST $BASE/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"MacBook Stand","price":1299,"quantity":25,"category":"Accessories"}' | jq

# Search products
curl "$BASE/api/products?search=headphone" | jq

# Update a product (replace <id>)
curl -s -X PUT $BASE/api/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"price":1099,"quantity":10}' | jq

# Delete a product
curl -s -X DELETE $BASE/api/products/<id> | jq

# Health check
curl $BASE/health | jq
```

---

## 🏷️ Environment Variables

| Variable     | Default                               | Description              |
|-------------|---------------------------------------|--------------------------|
| `PORT`       | `6000`                                | Server port              |
| `NODE_ENV`   | `development`                         | Environment mode         |
| `MONGO_URI`  | `mongodb://localhost:27017/shopcloud` | MongoDB connection string |

---

## 🏛️ Architecture Overview

```
Browser
   │
   ▼
[NodePort :30080]
   │
[shopcloud Service - ClusterIP]
   │
┌──┴──────────────────┐
│  Pod 1  │  Pod 2    │  ← 2 replicas
│ Node.js  │ Node.js  │
│ :6000   │ :6000    │
└──┬──────────────────┘
   │
[mongodb-service - ClusterIP :27017]
   │
[MongoDB Pod]
   │
[PersistentVolumeClaim - 1Gi]
```

---

## ✅ Production Checklist

- [x] Non-root Docker user (`nodeuser`)
- [x] Multi-stage Docker build (smaller image)
- [x] Graceful shutdown (SIGTERM handling)
- [x] Kubernetes liveness + readiness + startup probes
- [x] Resource requests and limits set
- [x] Init container waits for MongoDB
- [x] Rolling update strategy (zero downtime)
- [x] Persistent storage for MongoDB
- [x] Environment config via ConfigMap
- [x] Centralized error handling
- [x] Morgan HTTP request logging
- [x] Helmet security headers
- [x] CORS enabled

---

*Built for academic demonstration — cloud-native, containerized, CI/CD-enabled.*
