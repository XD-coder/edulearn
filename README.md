# QuizApp — Quiz & Assessment Platform

A full-stack quiz and assessment MVP built with **Spring Boot 3** (Java 17+) and **Next.js 15** (React 19, TypeScript).

## Stack

| Layer      | Technologies                                                            |
|------------|-------------------------------------------------------------------------|
| Backend    | Java 17+, Spring Boot 3, Spring Web, Spring Security, Spring JDBC, Flyway, PostgreSQL, JWT, Maven, Actuator |
| Frontend   | Next.js 15, React 19, TypeScript, Tailwind CSS v4, Axios, Zustand, React Hook Form, Zod |
| Infra      | Docker, Docker Compose, GitHub Actions CI                               |

## Features

- **Instructor**: Create quizzes, add multiple-choice questions, publish/unpublish, edit/delete
- **Student**: Browse available quizzes, attempt quizzes, view instant auto-graded results, track progress
- **Auth**: JWT-based simple authentication with role-based access (STUDENT / INSTRUCTOR)
- **API**: RESTful backend at `/api` with env-configurable CORS

## Local Stack

```bash
cd infra
docker compose up -d postgres
```

Then run the backend and frontend locally:

```bash
cd backend
mvn spring-boot:run
```

For the frontend on Windows PowerShell, set the API URL for the session if you are not using a `.env.local` file:

```powershell
cd frontend
$env:NEXT_PUBLIC_API_URL = 'http://localhost:8080/api'
npm run dev
```

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8080/api](http://localhost:8080/api)
- Health: [http://localhost:8080/api/actuator/health](http://localhost:8080/api/actuator/health)

## Local Development

### Backend

```bash
# Requires Java 17+ and the local PostgreSQL container running on localhost:5432
cd backend
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Create a `.env.local` with:
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

## Project Structure

```
├── backend/           Spring Boot 3 API
│   └── src/main/java/com/quizapp/
│       ├── config/        Security & CORS config
│       ├── controller/    REST controllers
│       ├── dto/           Request/response DTOs
│       ├── exception/     Global error handling
│       ├── model/         Domain models (POJOs)
│       ├── repository/    JDBC repositories
│       ├── security/      JWT util, filter, principal
│       └── service/       Business logic
├── frontend/          Next.js 15 App
│   └── src/
│       ├── app/           Pages (App Router)
│       ├── components/    Shared components
│       ├── lib/           Axios, types, schemas
│       └── stores/        Zustand auth store
├── infra/             Docker Compose
├── docs/              API documentation
└── .github/workflows/ CI pipeline
```

## API Endpoints

See [docs/api.md](docs/api.md) for the full API reference.

## License

MIT
