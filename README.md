# Quiztopia: Team A

A Minecraft-themed quiz game. Pick from a large library of quizzes, play **Normal** or **Hard** mode
(3 hearts, a ticking timer, double XP), and watch the **global and per-quiz leaderboards update live**. Every
player gets a unique **Game ID** and a procedurally generated pixel skin, and anyone can build and publish their own
quizzes in the **Quiz Builder**.

> Fan-made project. Not affiliated with Mojang or Microsoft. All art is original (generated SVG textures and skins).

## Features

| Area | What you get |
|---|---|
| Auth | Sign up, log in and log out with Supabase Auth (email + password; Google optional). Every page except the landing page and login/signup needs a session. |
| Quizzes | A library of 24 quizzes in 8 categories, filters by category, difficulty and search, plus a community tab. |
| Play | Questions served one at a time, server-side scoring, per-question timer, Normal and Hard modes, a "You Died" screen. |
| Results | Score, accuracy and every answer with the correct option revealed **after** the attempt ends, plus explanations. |
| Leaderboards | Global board (best score per official quiz) and per-quiz boards for each mode, all **live via Supabase Realtime**. |
| Profile | Game ID, pixel skin picker, rename, stats and a paginated attempt history. Public player pages. |
| Quiz Builder | Create, edit, reorder, publish and unpublish your own quizzes (2–4 options, timers, explanations). |
| Admin | Stats, plus moderation of every quiz: publish, unpublish, mark official, delete. |
| UX | Responsive (hotbar navigation on phones), loading, empty and error states everywhere, reduced-motion support. |

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>React client components] -- HTTP --> ALB[AWS Application Load Balancer]
  ALB --> E1[EC2 #1<br/>Docker: Next.js standalone]
  ALB --> E2[EC2 #2<br/>Docker: Next.js standalone]
  E1 & E2 -- "Server Actions / RSC<br/>(publishable key + user session)" --> SB[(Supabase<br/>Auth · Postgres + RLS)]
  E1 & E2 -- "game engine<br/>(secret key, server only)" --> SB
  B -- "Realtime WebSocket<br/>leaderboard changes" --> SB
  GH[GitHub Actions] -- "image" --> REG[GHCR + Docker Hub]
  GH -- "OIDC + SSM rolling deploy" --> E1 & E2
  REG --> E1 & E2
```

- **Next.js 16 App Router.** Server Components fetch data on the server. Client Components are used only for
  interaction (play screen, forms, live boards). All writes go through **Server Actions**, which re-check the user.
- **Supabase.** Auth (cookie sessions via `@supabase/ssr`, refreshed in `src/proxy.ts`), Postgres with **RLS on every
  table**, and Realtime Postgres Changes for the leaderboards.
- **Fair play.** Answer keys live in a separate table players can't read. The server engine grades answers with pure
  TypeScript rules and records them with one atomic Postgres function only the server may call. Timers use the
  database clock.

The full design, with decisions, schema, contracts and ownership, is in **[docs/blueprint](docs/blueprint/README.md)**.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend and server | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Backend services | Supabase: Auth, PostgreSQL, Row Level Security, Realtime |
| Tests | Vitest + Testing Library (unit and component), pgTAP (database) |
| Containers | Docker (multi-stage, standalone output, non-root) |
| Registries | GitHub Container Registry and Docker Hub |
| CI/CD | GitHub Actions (PR checks, semver release, rolling deploy, rollback) |
| Hosting | AWS: 2 × EC2 in 2 AZs behind an Application Load Balancer, SSM, IAM (OIDC) |

## Run it locally

Prerequisites: **Node.js 24 LTS** (`.nvmrc`) and **Docker Desktop** (for the local Supabase stack).

```bash
npm ci                         # install dependencies (also installs the git hooks)
npm run db:start               # start local Supabase in Docker (first run downloads images)
npx supabase status            # shows the local API URL, publishable key and secret key
cp .env.example .env.local     # then paste those keys into .env.local
npm run db:reset               # apply all migrations from scratch
npm run content:seed           # load the 24 library quizzes
npm run dev                    # open http://localhost:3000
```

Sign up at http://localhost:3000/signup (local email confirmation is off). To make yourself an admin, open Studio
(http://127.0.0.1:54323) → SQL editor:
`update public.profiles set role = 'admin' where game_id = 'YOUR-GAMEID';`

### Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` / `npm run build` / `npm start` | Develop / production build / run the build |
| `npm run lint` · `npm run typecheck` · `npm test` | ESLint · TypeScript · Vitest |
| `npm run format` | Prettier (with the Tailwind class sorter) |
| `npm run db:start` / `db:stop` / `db:reset` | Local Supabase |
| `npm run db:test` | pgTAP database tests (RLS, game functions) |
| `npm run db:types` | Regenerate `src/types/database.types.ts` |
| `npm run content:check` / `content:seed` | Validate / load `content/quizzes/*.json` |
| `docker compose --env-file .env.local up --build` | Run the production image locally against a cloud Supabase project |

## Environment variables

> `NEXT_PUBLIC_*` values are **frozen into the JavaScript at build time**. In CI they are Docker build args.
> Never put a secret in them.

| Variable | Secret? | Read at | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | No | build | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | No | build | Publishable (browser-safe) key |
| `NEXT_PUBLIC_SITE_URL` | No | build | Public site URL for auth redirects (the ALB URL in production) |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | No | build | `true` shows "Continue with Google" (configure Google in Supabase first) |
| `SUPABASE_SECRET_KEY` | **Yes** | runtime | Server-only key for the game engine, admin actions and the content seed. Bypasses RLS. |
| `APP_VERSION`, `GIT_COMMIT_SHA`, `INSTANCE_ID` | No | runtime | Set by the deploy script. Shown by `/api/health` and the footer. |

GitHub **Secrets**: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `SUPABASE_SECRET_KEY`, `SUPABASE_ACCESS_TOKEN`,
`SUPABASE_DB_PASSWORD`, `AWS_DEPLOY_ROLE_ARN`. GitHub **Variables**: `AWS_REGION`, `SUPABASE_PROJECT_REF`,
`TARGET_GROUP_ARN`, `ALB_DNS_NAME`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`.

## CI/CD and versioning

- **Every PR** (`pr-checks.yml`): lint, formatting, typecheck, unit and component tests, content validation,
  production build, TruffleHog secret scan, and, when the database changes, migrations + pgTAP tests + a generated
  types check. `pr-title.yml` enforces a Conventional Commit title. `main` is protected: checks + review required.
- **Every merge to `main`** (`deploy.yml`): calculate the next **semantic version** from Conventional Commits
  (`fix` → patch, `feat` → minor, `!` → major), tag it, publish a GitHub Release, `supabase db push`, load content, build
  the image and push it to **GHCR and Docker Hub** as `X.Y.Z`, `latest` and `sha-xxxxxxx`, then roll it out to the EC2
  instances **one at a time through SSM** and smoke-test the ALB.
- **Rollback** (`rollback.yml`): run it manually with any earlier tag (for example `1.3.2`), and it redeploys that image the same way.

## AWS

Two EC2 instances (t3.micro, Amazon Linux 2023) in two Availability Zones run the container behind an Application
Load Balancer. The target group checks `GET /api/health` every 10 s. Security groups allow the internet to reach
**only** the ALB, and the instances accept port 3000 **only from the ALB**. There's no SSH: deploys use SSM Run
Command. GitHub Actions assumes a least-privilege IAM role through OIDC, so no AWS keys are stored anywhere.
Step-by-step setup and the reasons for each service are in **[infra/README.md](infra/README.md)**.

## Decisions log

The main decisions, each with a one-line reason, are in [docs/blueprint/01-decisions.md](docs/blueprint/01-decisions.md).
Highlights:
- **Server-side scoring + separate answer-key table**, so answers can't leak to the browser.
- **Database clock for timers**, so refreshing or changing the browser clock can't buy time.
- **Realtime Postgres Changes, merged by player id + resync on reconnect**, so there are no duplicate leaderboard rows.
- **Global board counts only official quizzes**, so nobody can farm points with easy custom quizzes.
- **Mode and booster registries**, so a new game mode is one file.

## Contributing

Read **[CONTRIBUTING.md](CONTRIBUTING.md)**: fork → branch (`feature/...`) → Conventional Commits → PR → review.

## Demo

See [docs/demo-script.md](docs/demo-script.md).

## Team A

Chaitanya Shah (Lead), Yash Kruplani, Khushi Jaiswal, Toshita Nawaghare, Shifa Akbani, Atharva Thakre, Savya Agrawal
