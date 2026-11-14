# Quiztopi

A real-time quiz application built with Next.js and Supabase.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend & Server | Next.js (App Router), TypeScript |
| Backend Services | Supabase (Auth, PostgreSQL, Realtime) |
| Containers | Docker |
| Registries | Docker Hub & GitHub Container Registry (GHCR) |
| CI/CD | GitHub Actions |
| Hosting | AWS EC2 behind an Application Load Balancer |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd Quiztopi-A
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment template and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Database

Supabase (PostgreSQL) stores users, quizzes, attempts and the leaderboard. The schema lives in `supabase/migrations/` and is applied in filename order.

### Tables

| Table | Purpose |
|---|---|
| `profiles` | One row per user, created automatically by a trigger when someone signs up. Holds `display_name`, `game_id` and `role` (`player`, `host` or `admin`). |
| `quizzes` | Quiz details: title, category, difficulty, `xp_reward`, `time_per_question` and `is_published`. The id is text, so quizzes can have readable ids like `skew-dsa`. |
| `questions` | Questions for each quiz. `options` is JSON and `correct_option_id` marks the right answer. |
| `quiz_attempts` | One row per attempt (retakes allowed): `score`, `xp`, `correct_count`, `total_questions`, `completed_at`. |
| `quiz_answers` | The answer given to each question in an attempt. A unique rule on `(attempt_id, question_id)` stops a question being counted twice. |

### Why we designed it this way

- **Profile trigger:** every signed-up user automatically gets a profile, so the app never has to remember to create one.
- **Row Level Security (RLS):** the Supabase anon key is public, so access rules must live in the database. Players see only published quizzes, and only a quiz's creator or an admin can edit it. Users can change only their own `display_name` and `avatar_url`, so nobody can make themselves an admin.
- **Leaderboard function:** `leaderboard(range)` counts each user's best attempt per quiz, so retaking an easy quiz cannot farm points. Ties are broken by accuracy, then by who finished first. The `range` can be `today`, `week` or `all`.
- **Realtime:** `quiz_attempts` is in the `supabase_realtime` publication, and all signed-in users can read attempts. Scores are not secret, and Realtime only sends rows a user is allowed to read, so new scores appear on open leaderboard pages without a refresh.
- **Indexes:** they cover the common queries: quiz lists, a user's attempt history and leaderboard ranking.

### Run the database locally

You need Docker Desktop running.

```bash
npx supabase start
npx supabase db reset
```

`db reset` rebuilds the database by running every migration and then the seed files:

- `seed.sql`: 12 demo users
- `seed_quiz_content.sql`: 13 published quizzes with 52 questions
- `seed_attempts.sql`: demo attempts, so the leaderboard is not empty

The demo user password is for local development only and must never be used on the deployed app.

### Known limitations

- Players who can read a published quiz can also read `correct_option_id`. A later improvement is to grade only on the server and expose questions through a view without that column.
- Changing a user's `role` has to go through a server route using the service-role key, because the database blocks it for normal users.

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (bypasses RLS) |

## Team A

Chaitanya Shah (Lead), Yash Kruplani, Khushi Jaiswal, Toshita Nawaghare, Shifa Akbari, Atharva Thakre, Savya Agrawal
