# QuizApp API Reference

Base URL: `http://localhost:8080/api`

All protected endpoints require `Authorization: Bearer <token>` header.

---

## Auth

### POST `/auth/register`
Create a new account.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "STUDENT"
}
```
Role must be `STUDENT` or `INSTRUCTOR`.

**Response (201):**
```json
{
  "token": "eyJhbG...",
  "userId": 1,
  "email": "user@example.com",
  "fullName": "John Doe",
  "role": "STUDENT"
}
```

### POST `/auth/login`
**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):** Same as register response.

---

## Quizzes (Instructor)

### POST `/quizzes`
Create a quiz. **Requires INSTRUCTOR role.**

**Body:**
```json
{
  "title": "JavaScript Basics",
  "description": "Test your JS knowledge",
  "timeLimitMinutes": 30
}
```

### GET `/quizzes/my`
List instructor's own quizzes. **Requires INSTRUCTOR role.**

### GET `/quizzes/{id}`
Get quiz by ID. **Requires authentication.**

### PUT `/quizzes/{id}`
Update quiz details. **Requires INSTRUCTOR role + ownership.**

### DELETE `/quizzes/{id}`
Delete quiz and all questions/attempts. **Requires INSTRUCTOR role + ownership.**

### PATCH `/quizzes/{id}/publish`
Toggle publish status. **Requires INSTRUCTOR role + ownership.**

**Body:**
```json
{ "published": true }
```

---

## Questions (Instructor)

### POST `/quizzes/{quizId}/questions`
Add question to quiz. **Requires INSTRUCTOR role + quiz ownership.**

**Body:**
```json
{
  "text": "What is 1 + 1?",
  "optionA": "1",
  "optionB": "2",
  "optionC": "3",
  "optionD": "4",
  "correctOption": "B",
  "points": 1,
  "sortOrder": 0
}
```

### GET `/quizzes/{quizId}/questions`
List questions for a quiz. **Requires authentication.**

### PUT `/questions/{id}`
Update a question. **Requires INSTRUCTOR role + quiz ownership.**

### DELETE `/questions/{id}`
Delete a question. **Requires INSTRUCTOR role + quiz ownership.**

---

## Quizzes (Student)

### GET `/quizzes/available`
List all published quizzes. **Requires STUDENT role.**

---

## Attempts (Student)

### POST `/attempts/start/{quizId}`
Start a quiz attempt. One attempt per quiz per student. **Requires STUDENT role.**

### POST `/attempts/{id}/submit`
Submit answers. Auto-grades and returns score. **Requires STUDENT role.**

**Body:**
```json
{
  "answers": [
    { "questionId": 1, "selectedOption": "B" },
    { "questionId": 2, "selectedOption": "A" }
  ]
}
```

### GET `/attempts/my`
List all student's attempts. **Requires STUDENT role.**

### GET `/attempts/{id}`
Get attempt details. **Requires STUDENT role (own) or INSTRUCTOR (own quiz).**

### GET `/attempts/{id}/answers`
Get submitted answers. **Requires STUDENT role.**

### GET `/attempts/stats`
Get student stats (total attempts, avg score). **Requires STUDENT role.**

---

## Health

### GET `/actuator/health`
Returns `{ "status": "UP" }`.
