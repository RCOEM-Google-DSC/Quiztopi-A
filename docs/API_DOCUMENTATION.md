# 🔌 Quiztopi Backend API Documentation

This document specifies the complete REST API contract for the Quiztopia platform.

---

## 1. Authentication & OAuth

### `POST /api/auth` (Unified Auth Endpoint)
* **Description:** Unified entry point for signup, login, Google OAuth, and logout.
* **Payload Examples:**
  - **Signup:**
    ```json
    { "action": "signup", "email": "player@example.com", "password": "password123", "displayName": "CyberKnight" }
    ```
    *Response (201):* `{ "message": "Sign-up successful", "user": { "id": "...", "email": "...", "displayName": "..." } }`
  - **Login:**
    ```json
    { "action": "login", "email": "player@example.com", "password": "password123" }
    ```
    *Response (200):* Sets session cookies. `{ "message": "Login successful", "user": { ... } }`
  - **OAuth (Google):**
    ```json
    { "action": "oauth", "provider": "google" }
    ```
    *Response (200):* `{ "url": "https://accounts.google.com/o/oauth2/v2/auth?..." }`
  - **Logout:**
    ```json
    { "action": "logout" }
    ```
    *Response (200):* `{ "message": "Logged out successfully" }`

### `GET /api/auth`
* **Description:** Checks current session and returns user profile.
* **Response (200):** `{ "authenticated": true, "user": { "id": "...", "email": "...", "displayName": "...", "role": "player" | "admin" } }`

### `GET /auth/callback`
* **Description:** OAuth PKCE callback handler. Exchanges Google code for session cookie and redirects to `/quizzes`.

---

## 2. Quizzes & Game Engine

### `GET /api/quizzes`
* **Description:** Fetches all published quizzes for the lobby.
* **Access:** Public / Authenticated.
* **Response (200):**
  ```json
  {
    "quizzes": [
      {
        "id": "uuid",
        "title": "Next.js Core",
        "description": "Test your knowledge on React & Next.js",
        "time_per_question": 30,
        "is_published": true
      }
    ]
  }
  ```

### `POST /api/quizzes`
* **Description:** Admin creates a new quiz with questions and answers.
* **Access:** Admin only (`role: 'admin'`).

### `GET /api/quizzes/[id]`
* **Description:** Fetches quiz questions for the active gameplay screen.
* **Security:** Does **NOT** leak `correct_option_id` to prevent client-side inspection/cheating.

### `DELETE /api/quizzes/[id]`
* **Description:** Admin deletes a quiz.
* **Access:** Admin only.

### `POST /api/quizzes/[id]/submit`
* **Description:** Evaluates user's answers server-side, computes accuracy & score, and records attempt into PostgreSQL `quiz_attempts` table.
* **Payload:**
  ```json
  {
    "answers": [
      { "questionId": "q-1", "selectedOptionId": 2 },
      { "questionId": "q-2", "selectedOptionId": 1 }
    ],
    "timeTakenSeconds": 45
  }
  ```
* **Response (200):**
  ```json
  {
    "message": "Quiz submitted successfully",
    "attemptId": "uuid",
    "score": 200,
    "correctCount": 2,
    "totalQuestions": 2,
    "percentage": 100,
    "breakdown": [
      { "questionId": "q-1", "selectedOptionId": 2, "isCorrect": true }
    ]
  }
  ```

---

## 3. Realtime Leaderboard

### `GET /api/leaderboard`
* **Description:** Returns ranked player attempts ordered by score descending.
* **Response (200):**
  ```json
  {
    "leaderboard": [
      { "rank": 1, "displayName": "SarahConnor", "gameId": "EMBER-4F2A", "score": 980 }
    ]
  }
  ```

---

## 4. Admin Management & Monitoring

### `GET /api/admin/stats`
* **Description:** Returns platform summary counts (users, quizzes, attempts) and system health.
* **Access:** Admin only.

### `GET /api/admin/attendees`
* **Description:** Returns all player submission history for admin analysis.
* **Access:** Admin only.

### `GET /api/health`
* **Description:** Uncached dynamic health check endpoint returning `200 OK` for AWS Application Load Balancer (ALB).
