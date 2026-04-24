# AGENTS.md

## Purpose
This repository is a local-first full-stack app.
- Frontend runs on host machine (Next.js)
- Backend runs on host machine (Spring Boot, Java 17, JDBC)
- Database runs in Docker (PostgreSQL)

Use this file as the operational guide for coding agents.

## Canonical Local Commands
Run commands from the correct folder.

### Database (Docker)
- Start DB: cd infra && docker compose up -d postgres
- Check status: cd infra && docker compose ps
- Reset DB volume (Flyway mismatch or stale state): cd infra && docker compose down -v && docker compose up -d postgres

### Backend (Host)
- Build + tests: cd backend && mvn clean test
- Run API: cd backend && mvn spring-boot:run
- Package: cd backend && mvn clean package

### Frontend (Host)
- Install deps: cd frontend && npm install
- Dev server: cd frontend && npm run dev
- Build: cd frontend && npm run build
- Lint: cd frontend && npm run lint

## Runtime Topology
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- Backend health: http://localhost:8080/api/actuator/health
- PostgreSQL: localhost:5432 (containerized via Docker)

## Configuration Sources
- DB container config: [infra/docker-compose.yml](infra/docker-compose.yml)
- Backend base config: [backend/src/main/resources/application.yml](backend/src/main/resources/application.yml)
- Backend dev datasource override: [backend/src/main/resources/application-dev.yml](backend/src/main/resources/application-dev.yml)
- Frontend API client base URL: [frontend/src/lib/axios.ts](frontend/src/lib/axios.ts)

## Architecture Boundaries
Backend:
- Controllers: backend/src/main/java/com/quizapp/controller
- Services: backend/src/main/java/com/quizapp/service
- Repositories (JDBC): backend/src/main/java/com/quizapp/repository
- Security/JWT: backend/src/main/java/com/quizapp/security
- Migrations: backend/src/main/resources/db/migration

Frontend:
- Routes/pages: frontend/src/app
- Shared components: frontend/src/components
- API/types/schemas: frontend/src/lib
- Auth store: frontend/src/stores

## Project Conventions For Agents
- Keep backend data access in JDBC repository layer. Do not introduce JPA patterns unless explicitly requested.
- Do not run npm commands from repository root; run from frontend folder.
- Keep API calls centralized through frontend/src/lib/axios.ts.
- Reuse existing auth guard/store patterns in frontend/src/components/AuthGuard.tsx and frontend/src/stores/authStore.ts.
- Prefer small, focused changes and preserve existing package structure.

## Known Pitfalls
- Flyway checksum mismatch usually means stale DB volume from older migrations.
  - Fix: reset DB volume using docker compose down -v and restart postgres.
- Docker engine unavailable causes DB startup failures.
  - Fix: ensure Docker Desktop/engine is running before compose commands.
- Java mismatch can break backend run/build.
  - Use Java 17 for this project.

## Existing Documentation (Link, Do Not Duplicate)
- Main project docs: [README.md](README.md)
- API endpoints and request/response details: [docs/api.md](docs/api.md)
