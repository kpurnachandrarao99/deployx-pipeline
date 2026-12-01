![CI](https://github.com/kpurnachandrarao99/deployx-pipeline/actions/workflows/ci.yml/badge.svg)

# DeployX – Week 3: CI/CD Pipeline

## 1. Project Introduction

DeployX is a containerized Notes API application developed using Node.js, Express.js, PostgreSQL, and Docker.

The application allows users to create and retrieve notes through REST API endpoints. PostgreSQL stores the notes permanently, while Docker Compose manages the API and database services.

GitHub Actions automates code quality checks, API testing, Docker image building, and publishing images to Docker Hub.

## 2. Technologies Used

- Node.js
- Express.js
- PostgreSQL 16
- Docker
- Docker Compose
- Jest
- Supertest
- ESLint
- Git and GitHub
- GitHub Actions
- Docker Hub

## 3. Project Architecture

```text
Developer / GitHub
        |
        v
 GitHub Actions CI/CD
        |
        v
   ESLint and Jest
        |
        v
   Test Successful?
        |
        v
 Docker Build and Push
        |
        v
     Docker Hub
        |
        v
   deployx-api image
```

Application architecture:

```text
Laptop / Host Machine
        |
        | localhost:3000
        v
    Notes API
  Node.js / Express
        |
        | DATABASE_URL
        v
   PostgreSQL
    db:5432
        |
        v
  Named Volume
  postgres_data
```

## 4. How to Run the Application

### Step 1: Open the project directory

```powershell
cd D:\Codgen-Deploy-X-Project\deployx-pipeline
```

### Step 2: Build and start containers

```powershell
docker compose up --build -d
```

### Step 3: Verify containers

```powershell
docker compose ps
```

### Step 4: Check API health

```powershell
curl.exe http://localhost:3000/health
```

Expected response:

```json
{"status":"ok"}
```

### Step 5: Create a note

```powershell
curl.exe -X POST http://localhost:3000/notes -H "Content-Type: application/json" -d '{"content":"DeployX test note"}'
```

### Step 6: Retrieve notes

```powershell
curl.exe http://localhost:3000/notes
```

## 5. How to Run ESLint

ESLint checks JavaScript code for coding errors and quality issues.

Open the application directory:

```powershell
cd app
```

Install dependencies:

```powershell
npm ci
```

Run ESLint:

```powershell
npm run lint
```

A successful execution indicates that ESLint found no linting errors.

## 6. How to Run Tests

The project uses Jest and Supertest to test API endpoints.

Make sure the PostgreSQL database is running through Docker Compose before running the tests.

From the project root:

```powershell
docker compose up -d db
```

Open the application directory:

```powershell
cd app
```

Run the tests:

```powershell
npm test
```

The automated tests verify:

1. GET /health returns HTTP 200.
2. POST /notes creates a new note.
3. GET /notes retrieves the created note.

A successful test run confirms that the API endpoints work as expected.

## 7. How the CI/CD Pipeline Works

The project uses GitHub Actions to automate continuous integration and continuous delivery.

The workflow is defined in:

`.github/workflows/ci.yml`

The pipeline contains two main jobs:

1. Test
2. Build and push Docker image

The build-and-push job runs only after the test job succeeds.

### Job 1: Test

The Test job runs on an Ubuntu GitHub Actions runner.

It performs the following steps:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Starts a PostgreSQL 16 service.
4. Installs application dependencies using `npm ci`.
5. Runs ESLint using `npm run lint`.
6. Runs Jest tests using `npm test`.

If any test or lint command fails, the job fails.

### Job 2: Build and Push Docker Image

The Build and Push Docker Image job runs only after the Test job succeeds.

It performs the following steps:

1. Checks out the repository.
2. Sets up Docker Buildx.
3. Logs in to Docker Hub using GitHub repository secrets.
4. Builds the Docker image using the application Dockerfile.
5. Pushes the image to Docker Hub.

Docker image tags:

- `latest`
- Commit SHA

Example:

```text
kpurnachandrarao99/deployx-api:latest
kpurnachandrarao99/deployx-api:<commit-sha>
```

## 8. Workflow Triggers

The GitHub Actions workflow is triggered by:

### Push event

Whenever code is pushed to a branch, the workflow starts.

The Test job runs first. If it succeeds, the Docker image build-and-push job runs.

### Pull request event

Whenever a pull request is opened or updated, the workflow runs.

The Test job checks the code. The Docker build-and-push job is skipped for pull request events.

These triggers help identify errors before merging code into the main branch.

## 9. Required GitHub Secrets

The following repository secrets are required for Docker Hub authentication:

| Secret name | Purpose |
|---|---|
| `DOCKERHUB_USERNAME` | Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |

These secrets are configured under:

GitHub Repository → Settings → Secrets and variables → Actions.

Secret values are not stored directly in the workflow file.

## 10. Why Commit-SHA Image Tagging Is Used

The Docker image is published with two tags:

- `latest`
- Git commit SHA

The `latest` tag identifies the most recently published image.

The commit-SHA tag identifies the exact source-code version used to build the image.

Benefits:

1. Identifies the exact version of the application.
2. Helps track which source commit produced an image.
3. Makes it easier to roll back to an earlier image.
4. Supports reproducible deployment and debugging.
5. Prevents confusion between different builds.

## 11. Docker Hub

Docker images are published to:

https://hub.docker.com/r/kpurnachandrarao99/deployx-api

Image tags include `latest` and individual commit SHA versions.

## 12. Git Release

Week 3 release tag:

`v1.0.0`

The release tag identifies the completed Week 3 CI/CD project version.

## 13. Debugging Commands

Check container status:

```powershell
docker compose ps
```

View API logs:

```powershell
docker compose logs api
```

View database logs:

```powershell
docker compose logs db
```

Check database notes:

```powershell
docker compose exec db psql -U notesuser -d notesdb -c "SELECT * FROM notes;"
```

## 14. Conclusion

The DeployX project demonstrates containerization, PostgreSQL database integration, automated API testing, code quality checking, and CI/CD automation.

GitHub Actions automatically tests the application and publishes Docker images to Docker Hub when code is pushed successfully.

The project demonstrates a basic automated software development and delivery workflow using modern DevOps tools.

**End of DeployX Week 3 README.**