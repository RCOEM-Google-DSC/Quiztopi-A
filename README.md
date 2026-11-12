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

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (bypasses RLS) |

## Team A

Chaitanya Shah (Lead), Yash Kruplani, Khushi Jaiswal, Toshita Nawaghare, Shifa Akbari, Atharva Thakre, Savya Agrawal
