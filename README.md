# DeployX – Week 4: Kubernetes Deployment

## 1. Project Introduction

DeployX is a containerized Notes API application developed using Node.js, Express.js, PostgreSQL, Docker, and Kubernetes.

The application allows users to create and retrieve notes through REST API endpoints. PostgreSQL stores notes persistently.

The project demonstrates:

- Docker containerization.
- PostgreSQL database integration.
- Automated testing using Jest and Supertest.
- Code quality checks using ESLint.
- CI/CD automation using GitHub Actions.
- Docker image publishing to Docker Hub.
- Kubernetes deployment and scaling.
- Self-healing and database persistence.
- Rolling updates and rollback.

## 2. Technologies Used

- Node.js
- Express.js
- PostgreSQL 16
- Docker
- Docker Compose
- Kubernetes
- Kind
- kubectl
- Jest
- Supertest
- ESLint
- Git and GitHub
- GitHub Actions
- Docker Hub

## 3. Project Architecture

### CI/CD Architecture

```text
Developer
    |
    v
GitHub Repository
    |
    v
GitHub Actions
    |
    +---- ESLint
    |
    +---- Jest Tests
    |
    v
Docker Build and Push
    |
    v
Docker Hub
    |
    v
SHA-tagged Docker Images
```

### Kubernetes Architecture

```text
Developer / Laptop
       |
       v
GitHub Repository
       |
       v
GitHub Actions CI/CD
       |
       v
Docker Hub
       |
       v
Kind Kubernetes Cluster
       |
       +---- Notes API Service
       |           |
       |           v
       |      Notes API Deployment
       |           |
       |       3 API Pods
       |           |
       |           v
       |      PostgreSQL Service
       |           |
       |           v
       |      PostgreSQL Deployment
       |           |
       |           v
       |      Persistent Volume Claim
       |
       v
Laptop API Access
localhost:8080
```

## 4. How to Run the Application Using Docker Compose

### Step 1: Clone the repository

```bash
git clone https://github.com/kpurnachandrarao99/deployx-pipeline.git
cd deployx-pipeline
```

### Step 2: Build and start containers

```bash
docker compose up --build -d
```

### Step 3: Verify containers

```bash
docker compose ps
```

### Step 4: Check API health

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{"status":"ok"}
```

### Step 5: Create a note

```bash
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"content":"DeployX test note"}'
```

### Step 6: Retrieve notes

```bash
curl http://localhost:3000/notes
```

## 5. ESLint and Automated Tests

### Run ESLint

```bash
cd app
npm ci
npm run lint
```

### Run Jest tests

Start PostgreSQL:

```bash
docker compose up -d db
```

From the application directory:

```bash
npm test
```

The tests verify the API health endpoint, note creation, and note retrieval.

## 6. CI/CD Pipeline

The GitHub Actions workflow is defined in:

`.github/workflows/ci.yml`

The pipeline contains two main jobs.

### Job 1: Test

- Checks out the repository.
- Sets up Node.js 22.
- Starts PostgreSQL 16.
- Installs dependencies using npm ci.
- Runs ESLint.
- Runs Jest tests.

### Job 2: Build and Push Docker Image

This job runs after successful tests.

- Checks out the repository.
- Sets up Docker Buildx.
- Logs in to Docker Hub using GitHub repository secrets.
- Builds the Docker image.
- Pushes the image to Docker Hub.

The Docker image is tagged with:

- `latest`
- Git commit SHA

### Required GitHub Secrets

| Secret | Purpose |
|---|---|
| DOCKERHUB_USERNAME | Docker Hub username |
| DOCKERHUB_TOKEN | Docker Hub access token |

These secrets are configured under GitHub Repository Settings → Secrets and variables → Actions.

## 7. Docker Hub Images and SHA Tags

Docker Hub repository:

https://hub.docker.com/r/deployx/deployx-api

Images use commit SHA tags to identify specific application versions.

### v1 Image

```text
deployx/deployx-api:<VERIFIED_V1_SHA>
```

Replace the placeholder with the actual Week 3 image SHA.

### v2 Image

```text
deployx/deployx-api:5fb28b818ecbeb493361f5c2a8f243ae46d22707
```

The v2 image includes the API version endpoint.

SHA-based image tagging makes it easier to identify application versions, reproduce deployments, and roll back to previous releases.

## 8. Kubernetes Deployment

The project uses Kind to run a local Kubernetes cluster.

### Step 1: Create the Kind cluster

```bash
kind create cluster --name deployx --config kind-config.yaml
```

### Step 2: Create the namespace

```bash
kubectl apply -f k8s/namespace.yaml
```

### Step 3: Create the ConfigMap

```bash
kubectl apply -f k8s/configmap.yaml
```

### Step 4: Create the database Secret

Create the Secret using the database credentials configured for the project.

```bash
kubectl create secret generic deployx-db-secret -n deployx \
  --from-literal=POSTGRES_USER=YOUR_DB_USER \
  --from-literal=POSTGRES_PASSWORD=YOUR_DB_PASSWORD \
  --from-literal=DATABASE_URL=postgres://YOUR_DB_USER:YOUR_DB_PASSWORD@db:5432/notesdb
```

Replace the example values with matching database credentials. Never commit actual passwords or tokens to GitHub.

### Step 5: Deploy PostgreSQL

```bash
kubectl apply -f k8s/postgres.yaml
kubectl rollout status deployment/postgres -n deployx
```

### Step 6: Deploy Notes API

```bash
kubectl apply -f k8s/api.yaml
kubectl rollout status deployment/notes-api -n deployx
```

### Step 7: Verify Kubernetes resources

```bash
kubectl get all -n deployx
kubectl get pvc -n deployx
```

### Step 8: Test the API

```bash
curl http://localhost:8080/health
curl http://localhost:8080/notes
```

The Kind cluster configuration maps the host port to the Kubernetes NodePort.

## 9. Kubernetes Manifest Explanation

| Manifest | Purpose |
|---|---|
| `k8s/namespace.yaml` | Creates the deployx namespace |
| `k8s/configmap.yaml` | Stores non-sensitive application configuration |
| `k8s/postgres.yaml` | Creates PostgreSQL Deployment, Service and PVC |
| `k8s/api.yaml` | Creates Notes API Deployment and NodePort Service |
| `k8s/examples/secret.example.yaml` | Provides an example Secret configuration using placeholder values |
| `kind-config.yaml` | Configures the local Kind cluster and port mapping |

### API Deployment

The Notes API Deployment uses three replicas.

The rolling update strategy is configured with:

- maxSurge: 1
- maxUnavailable: 0

Readiness and liveness probes monitor application availability and health.

### PostgreSQL Deployment

PostgreSQL uses a Persistent Volume Claim to preserve database data when its pod is recreated.

## 10. Self-Healing and Database Persistence

### Q1: Who replaced the API pod, and how many replicas did you have?

The Kubernetes Deployment controller uses a ReplicaSet to maintain the desired number of pods. When one API pod was deleted, the ReplicaSet automatically created a replacement pod.

We configured three API replicas, and Kubernetes maintained the desired count of three.

### Q2: Why did your notes survive deleting the database pod?

PostgreSQL data was stored using a Persistent Volume Claim (PVC) connected to persistent storage.

When the PostgreSQL pod was deleted, Kubernetes recreated the pod and attached the same persistent storage. Therefore, previously stored notes remained available.

## 11. Failed Release and Rollback

### Q3: Why did users keep getting HTTP 200 during the bad rollout?

The previously running API pods remained healthy while the new pods failed to pull the invalid Docker image.

Kubernetes readiness probes prevented unavailable pods from receiving Service traffic. The rolling update strategy with maxUnavailable set to zero helped preserve the existing available replicas.

Therefore, requests continued reaching healthy API pods.

### Q4: What is the difference between readiness and liveness probes? Why is a database-dependent liveness probe risky?

**Readiness probe:**

Checks whether the application is ready to receive traffic. When the probe fails, Kubernetes removes the pod from the Service endpoints until it becomes ready again.

**Liveness probe:**

Checks whether the application is healthy enough to continue running. If it fails repeatedly, Kubernetes restarts the container.

A database-dependent liveness probe is risky because a temporary database outage could cause Kubernetes to repeatedly restart otherwise healthy API containers. This can make recovery more difficult.

## 12. What I Would Improve

1. **Database backups:** Implement automated PostgreSQL backups and recovery procedures to protect important application data.

2. **HTTPS and Ingress:** Configure an Ingress controller with TLS to provide secure external API access.

3. **Automated Kubernetes deployment:** Extend GitHub Actions to automatically deploy new SHA-tagged Docker images after successful testing, with deployment verification and rollback.

## 13. Deployment and Rollback Evidence

The following evidence is collected for the Week 4 Kubernetes deployment:

- Three Notes API replicas running successfully.
- PostgreSQL pod running successfully.
- Persistent Volume Claim showing Bound status.
- API health endpoint returning HTTP 200.
- API pod self-healing tested by deleting an API pod.
- Database persistence tested after deleting the PostgreSQL pod.
- Rolling update demonstrated.
- Invalid Docker image release investigated.
- Rollback performed using Kubernetes rollout undo.

### Screenshot Evidence

The screenshot of the Kubernetes resources is saved at:

```text
evidence/week-4-kubectl-get-all.png
```

### Screen Recording Evidence

The screen recording demonstrates:

- Zero-downtime update.
- Failed image release.
- Kubernetes rollback.
- Successful API health check.

Recording link: ADD_YOUR_RECORDING_LINK

## 14. Git Release Tag

Week 3 release tag:

```text
v1.0.0
```

Week 4 release tag:

```text
week-4
```

Create and push the Week 4 tag:

```bash
git tag week-4
git push --tags
```

## 15. GitHub Repository

Repository:

https://github.com/kpurnachandrarao99/deployx-pipeline

Docker Hub:

https://hub.docker.com/r/deployx/deployx-api

## 16. Conclusion

DeployX demonstrates a basic DevOps workflow involving application development, containerization, automated testing, CI/CD, Docker image publishing, and Kubernetes deployment.

The Week 4 project demonstrates Kubernetes deployment management, application scaling, self-healing, persistent database storage, rolling updates, and rollback.

This project provides practical experience with container orchestration and automated software delivery.