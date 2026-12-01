![CI](https://github.com/kpurnachandrarao99/deployx-pipeline/actions/workflows/ci.yml/badge.svg)

# DeployX - Week 2: Docker Compose and PostgreSQL

## 1. Project Introduction

DeployX is a containerized Notes API application built using Node.js, Express.js, PostgreSQL, and Docker Compose.

The application allows users to create and retrieve notes through REST API endpoints. PostgreSQL stores the notes permanently, while Docker Compose manages the API and database services together.

A named Docker volume preserves database data even when containers are stopped or restarted.

## 2. Architecture Diagram

```text
Laptop / Host Machine
        |
        | localhost:3000
        v
    Notes API (api)
    Node.js / Express
        |
        | DATABASE_URL
        v
    PostgreSQL (db:5432)
        |
        v
    pgdata (Named Volume)
```

## 3. API and Database Services

### API Service

- Built using Node.js and Express.js.
- Runs inside a Docker container.
- Exposes port 3000 to the host machine.
- GET /health checks API health.
- GET /notes retrieves all notes.
- POST /notes creates a new note.
- Uses the pg package to communicate with PostgreSQL.

### Database Service

- Uses the PostgreSQL 16 Alpine Docker image.
- Database name: notesdb
- Username: notesuser
- Stores notes in the notes table.
- Uses the pgdata named volume for persistent storage.
- A health check verifies that PostgreSQL is ready.

## 4. Three Startup Steps

### Step 1: Open the project directory

```powershell
cd D:\Codgen-Deploy-X-Project\deployx-pipeline
```

### Step 2: Build and start the containers

```powershell
docker compose up --build -d
```

### Step 3: Verify running containers

```powershell
docker compose ps
```

## 5. Test Commands

### Check API health

```powershell
curl.exe http://localhost:3000/health
```

Expected response:

```json
{"status":"ok"}
```

### Create a note

```powershell
curl.exe -X POST http://localhost:3000/notes -H "Content-Type: application/json" -d '{"content":"stored in postgres"}'
```

### Retrieve notes

```powershell
curl.exe http://localhost:3000/notes
```

### Verify notes in PostgreSQL

```powershell
docker compose exec db psql -U notesuser -d notesdb -c "SELECT * FROM notes;"
```

## 6. Answers to Q1 and Q2

### Q1. What happens when the API container restarts?

When the API container restarts, the application reconnects to PostgreSQL. Previously stored notes remain available because the database data is stored separately in the PostgreSQL container's named volume.

### Q2. What happens when the database container is recreated?

The PostgreSQL data remains available because Docker Compose uses the pgdata named volume. The volume persists independently of the database container, provided it is not explicitly deleted.

## 7. Four Debugging Commands

### 1. Check container status

```powershell
docker compose ps
```

Shows the running state and health status of API and database containers.

### 2. View API logs

```powershell
docker compose logs api
```

Displays API logs to identify application errors, startup issues, and database connection problems.

### 3. View database logs

```powershell
docker compose logs db
```

Displays PostgreSQL logs to identify database startup, authentication, and connection issues.

### 4. Execute a SQL query inside PostgreSQL

```powershell
docker compose exec db psql -U notesuser -d notesdb -c "SELECT * FROM notes;"
```

Connects to the PostgreSQL database inside the running container and displays all stored notes.

---

End of DeployX Week 2 README.
