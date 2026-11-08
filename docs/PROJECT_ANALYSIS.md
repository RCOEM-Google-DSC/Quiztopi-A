# Quiztopi-A: Project Analysis, Feature Breakdown & Implementation Plan

> **Generated on:** November 6, 2026  
> **Project Repository:** Quiztopi-A (`https://github.com/RCOEM-Google-DSC/Quiztopi-A.git`)  
> **Tech Stack:** Next.js 15 (App Router, React 19, TypeScript), Supabase (PostgreSQL, Auth, SSR, Realtime), Docker, AWS (EC2 + ALB).

---

## 1. Executive Summary

**Quiztopi** is a real-time multiplayer quiz platform built using Next.js 15 App Router and Supabase. Currently, the repository contains:
- Baseline project scaffolding with Next.js 15, React 19, and TypeScript.
- Supabase SSR cookie and session management layer (client, server, and middleware).
- Core REST API endpoints for user authentication (`signup`, `login`, `logout`), profile retrieval (`profile`), admin statistics (`admin/stats`), and an uncached ALB health check (`health`).
- Baseline Supabase CLI local configuration.

### Immediate Technical Deficits
1. **Database Schema Missing:** The API handlers query `profiles`, `quizzes`, and `quiz_attempts`, but no SQL migration files exist in `supabase/migrations/`.
2. **Missing Frontend Styling Packages:** `src/app/globals.css` uses `@tailwind` directives, but `tailwindcss`, `postcss`, and `autoprefixer` are missing from `package.json`.
3. **No Interactive UI:** Only a placeholder landing page exists displaying the logged-in user's email; no forms, lobbies, or game screens are built.
4. **No Realtime Game Engine:** Multiplayer WebSocket / Supabase Realtime channels for game lobbies, countdown timers, synchronized questions, answer evaluation, and leaderboards are not yet implemented.

---

## 2. File-by-File Breakdown & Feature Summary

### 2.1. Project Configuration & Metadata

#### `package.json`
- **Location:** `Quiztopi-A/package.json`
- **Purpose:** Project dependency and script manifest.
- **Dependencies:**
  - `next`: `^15.1.0`
  - `react`: `^19.0.0`
  - `react-dom`: `^19.0.0`
  - `@supabase/supabase-js`: `^2.47.0`
  - `@supabase/ssr`: `^0.5.0`
- **Dev Dependencies:** `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `@eslint/eslintrc`.
- **Scripts:** `dev`, `build`, `start`, `lint`.
- **Notes:** Tailwind CSS packages (`tailwindcss`, `postcss`, `autoprefixer`) need to be added.

#### `package-lock.json`
- **Location:** `Quiztopi-A/package-lock.json`
- **Purpose:** Dependency lockfile for deterministic npm package installs.

#### `tsconfig.json`
- **Location:** `Quiztopi-A/tsconfig.json`
- **Purpose:** TypeScript configuration.
- **Features:** Target `ES2017`, strict mode enabled, Next.js bundler module resolution, path alias `@/*` mapped to `./src/*`.

#### `next.config.ts`
- **Location:** `Quiztopi-A/next.config.ts`
- **Purpose:** Next.js build and runtime configuration.
- **Features:** Baseline export of `NextConfig` object.

#### `.env.example`
- **Location:** `Quiztopi-A/.env.example`
- **Purpose:** Environment variable template.
- **Keys Defined:**
  - `NEXT_PUBLIC_SUPABASE_URL`: Public Supabase project URL.
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/public API key.
  - `SUPABASE_SERVICE_ROLE_KEY`: Secret service role key bypassing Row Level Security (RLS).

#### `.gitignore`
- **Location:** `Quiztopi-A/.gitignore`
- **Purpose:** Excludes `node_modules`, `.next`, `.env*` local secrets, build outputs, and diagnostic logs from version control.

#### `README.md`
- **Location:** `Quiztopi-A/README.md`
- **Purpose:** Project documentation detailing tech stack, local setup instructions, environment variables, and team member directory.

---

### 2.2. Supabase Integration & Session Layer

#### `src/lib/supabase/client.ts`
- **Location:** `Quiztopi-A/src/lib/supabase/client.ts`
- **Purpose:** Client-side Supabase browser client factory.
- **Features:** Exports `createClient()` using `createBrowserClient` from `@supabase/ssr` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Scope:** Used in Client Components (`"use client"`).

#### `src/lib/supabase/server.ts`
- **Location:** `Quiztopi-A/src/lib/supabase/server.ts`
- **Purpose:** Server-side Supabase client factory.
- **Features:** Exports async `createClient()` using `createServerClient` from `@supabase/ssr`. Manages cookies using Next.js `cookies()` (`getAll` and `setAll` with try/catch fallback for Server Components).
- **Scope:** Used in Server Components, Server Actions, and Route Handlers.

#### `src/lib/supabase/middleware.ts`
- **Location:** `Quiztopi-A/src/lib/supabase/middleware.ts`
- **Purpose:** Next.js middleware session refresher.
- **Features:**
  - Instantiates `createServerClient` with the incoming `NextRequest` cookie store.
  - Calls `supabase.auth.getUser()` to validate and refresh user session tokens.
  - Returns `NextResponse` with updated session cookies.

#### `src/middleware.ts`
- **Location:** `Quiztopi-A/src/middleware.ts`
- **Purpose:** Global Next.js middleware configuration.
- **Features:** Runs `updateSession(request)` across all routes except static assets, images, and `favicon.ico`. Ensures continuous authentication state.

---

### 2.3. Backend API Route Handlers

#### `src/app/api/health/route.ts`
- **Endpoint:** `GET /api/health`
- **Features:**
  - Exports `dynamic = "force-dynamic"` to guarantee responses are never cached by CDN or Next.js cache.
  - Returns `{ status: "ok", timestamp: ISOString, uptime: process.uptime() }` with HTTP 200.
- **Target:** AWS Application Load Balancer (ALB) health checks and uptime monitors.

#### `src/app/api/auth/signup/route.ts`
- **Endpoint:** `POST /api/auth/signup`
- **Payload:** `{ email, password, displayName }`
- **Validation:** Ensures email and password are provided; validates minimum password length (6 characters).
- **Logic:** Calls `supabase.auth.signUp()`, stores `display_name` in auth metadata.
- **Response:** HTTP 201 with `{ message: "Sign-up successful", user: { id, email, displayName } }` or HTTP 400/500 error.

#### `src/app/api/auth/login/route.ts`
- **Endpoint:** `POST /api/auth/login`
- **Payload:** `{ email, password }`
- **Logic:** Calls `supabase.auth.signInWithPassword()`. Supabase sets authentication cookies via SSR headers.
- **Response:** HTTP 200 with `{ message: "Login successful", user: { id, email, displayName } }` or HTTP 401/400/500 on failure.

#### `src/app/api/auth/logout/route.ts`
- **Endpoint:** `POST /api/auth/logout`
- **Logic:** Calls `supabase.auth.signOut()` to invalidate session and clear cookies.
- **Response:** HTTP 200 with `{ message: "Logged out successfully" }`.

#### `src/app/api/user/profile/route.ts`
- **Endpoint:** `GET /api/user/profile`
- **Security:** Verifies logged-in user via `supabase.auth.getUser()`; returns HTTP 401 if unauthenticated.
- **Data Access:** Queries `public.profiles` table for `id, game_id, display_name, role, created_at`.
- **Fallback Logic:** If profile record is not found, falls back to `user_metadata` or email prefix, setting default role to `"player"`.
- **Response:** HTTP 200 with profile object.

#### `src/app/api/admin/stats/route.ts`
- **Endpoint:** `GET /api/admin/stats`
- **Security:**
  - Verifies user authentication (HTTP 401 if invalid).
  - Checks `public.profiles.role === "admin"` (HTTP 403 Forbidden if not admin).
- **Data Access:** Executes parallel exact count queries across `profiles`, `quizzes`, and `quiz_attempts`.
- **Response:** HTTP 200 with `{ totalUsers, totalQuizzes, totalAttempts, systemStatus: "healthy" }`.

---

### 2.4. Frontend UI Layer

#### `src/app/globals.css`
- **Location:** `Quiztopi-A/src/app/globals.css`
- **Features:** Declares Tailwind directives (`@tailwind base`, `@tailwind components`, `@tailwind utilities`) and default sans-serif font stack.

#### `src/app/layout.tsx`
- **Location:** `Quiztopi-A/src/app/layout.tsx`
- **Features:** Root layout wrapping all routes with HTML shell, meta title (`"Quiztopi"`), and importing `globals.css`.

#### `src/app/page.tsx`
- **Location:** `Quiztopi-A/src/app/page.tsx`
- **Features:** Minimal Server Component landing page that checks auth session via `supabase.auth.getUser()` and prints login status.

---

### 2.5. Supabase Local Configuration

#### `supabase/config.toml`
- **Location:** `Quiztopi-A/supabase/config.toml`
- **Features:** Supabase CLI local dev configuration (`project_id = "Quiztopi-A"`), API port `54321`, PostgreSQL 17 port `54322`, schema exposure for `public` and `graphql_public`.

#### `supabase/.gitignore`
- **Location:** `Quiztopi-A/supabase/.gitignore`
- **Features:** Ignores `.branches`, `.temp`, and `.env.*.local` files inside the Supabase folder.

#### `supabase/migrations/.gitkeep`
- **Location:** `Quiztopi-A/supabase/migrations/.gitkeep`
- **Status:** Empty directory placeholder. Needs initial migration scripts.

---

## 3. Database Schema Requirements

To support existing code and the full quiz flow, the following database schema must be created via Supabase migrations:

```sql
-- 1. Profiles Table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  game_id TEXT UNIQUE,
  display_name TEXT,
  role TEXT DEFAULT 'player' CHECK (role IN ('player', 'admin', 'host')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    'player'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Quizzes Table
CREATE TABLE public.quizzes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  time_per_question INT DEFAULT 30, -- seconds
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Questions Table
CREATE TABLE public.questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL, -- [{"id": 1, "text": "Option A"}, ...]
  correct_option_id INT NOT NULL,
  order_index INT NOT NULL,
  points INT DEFAULT 100
);

-- 4. Quiz Sessions (Live Games)
CREATE TABLE public.quiz_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  host_id UUID REFERENCES public.profiles(id),
  pin_code VARCHAR(6) UNIQUE NOT NULL,
  status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'finished')),
  current_question_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Quiz Attempts / Participants
CREATE TABLE public.quiz_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES public.quiz_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  score INT DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Player Answers (Live evaluation)
CREATE TABLE public.player_answers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES public.quiz_sessions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  selected_option_id INT,
  is_correct BOOLEAN,
  response_time_ms INT,
  awarded_points INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Comprehensive Implementation Plan

```mermaid
flowchart TD
    P1["Phase 1: Environment & DB Foundation"] --> P2["Phase 2: Auth & User Profile UI"]
    P2 --> P3["Phase 3: Quiz Management (CRUD)"]
    P3 --> P4["Phase 4: Real-Time Multiplayer Engine"]
    P4 --> P5["Phase 5: Admin Panel & Game Polish"]
    P5 --> P6["Phase 6: Dockerization & AWS CI/CD"]
```

### Phase 1: Environment & Database Foundation
1. **Fix CSS & Build Dependencies:**
   - Install `tailwindcss`, `postcss`, `autoprefixer`.
   - Initialize `postcss.config.mjs` and `tailwind.config.ts`.
2. **Apply Supabase Migrations:**
   - Create initial migration `001_initial_schema.sql` covering `profiles`, `quizzes`, `questions`, `quiz_sessions`, `quiz_attempts`, and `player_answers`.
   - Setup Row Level Security (RLS) policies allowing players to read published quizzes and access only their own attempts.
   - Attach `handle_new_user` trigger to `auth.users`.

### Phase 2: Authentication & Profile UI
1. **Auth Pages:**
   - `/auth/login`: Email/password login with client-side error handling and redirect.
   - `/auth/signup`: Display name, email, and password registration form.
2. **User Profile View & Edit:**
   - `/profile`: View user stats, total quizzes attempted, profile edit form (display name, game avatar).

### Phase 3: Quiz Creation & Management
1. **Quiz Creation Studio:**
   - `/quizzes/create`: Multi-step form to build quiz title, time per question, and add questions with multiple options.
2. **Quiz Library & Dashboard:**
   - `/quizzes`: Browse quizzes, filter by category/difficulty, search.
   - `/quizzes/[id]`: Quiz overview and "Host Game" trigger.

### Phase 4: Real-Time Multiplayer Gameplay Engine
1. **Session & PIN Management:**
   - Generate unique 6-digit PIN when a host initiates a game session.
   - Player join page `/play` with PIN input and nickname confirmation.
2. **Supabase Realtime Channel Integration:**
   - **Lobby Channel:** Broadcast participant join/leave events.
   - **Game Host Channel:** Controls `start_game`, `next_question`, and `reveal_answers`.
   - **Player Channel:** Synchronized countdown clock, question view, instant single-tap answer submission.
   - **Leaderboard Calculation:** Server-side score computation based on correctness + response time, broadcast at the end of each round.

### Phase 5: Admin Dashboard & Analytics
1. **Admin UI (`/admin`):**
   - Connect to `/api/admin/stats` to show aggregate cards (Users, Quizzes, Attempts).
   - User moderation table (change roles, disable accounts).
   - Quiz moderation table (unpublish/delete reported quizzes).

### Phase 6: Production Containerization & CI/CD
1. **Docker Setup:**
   - Create optimized multi-stage `Dockerfile` (standalone Next.js output) and `.dockerignore`.
2. **GitHub Actions Workflow:**
   - Build container image, run tests and linting.
   - Push image to GitHub Container Registry (GHCR) and Docker Hub.
   - Automatic deployment to AWS EC2 behind Application Load Balancer (ALB).
3. **ALB Validation:**
   - Confirm `/api/health` returns status `200 ok` for ALB target group health checks.
