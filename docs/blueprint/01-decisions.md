# 1. Assumptions and decisions

Every line here is written so any team member can say it to a judge. "Why" is one line on purpose.

## 1.1 Versions (checked on the npm registry on 2 Nov 2026)

| Tool | Use | Why / warning |
|---|---|---|
| Node.js | **24 LTS** (`.nvmrc` = `24`, Docker `node:24-slim`) | Vitest 5 supports Node `^22.12`, `^24` or `>=26`, **not 25**. A machine on Node 25 must switch to 24. |
| Next.js | **16.4.x**, App Router | Start with `npx create-next-app@16`. Needs Node ≥ 20.9. |
| React | 19.x | Installed by create-next-app. |
| TypeScript | **5.9.x** (keep create-next-app's `^5`) | npm's `latest` is TS 7.0, but `typescript-eslint` (used by `eslint-config-next`) only supports TS `<6.1`. **Do not upgrade TS.** |
| Tailwind CSS | 4.x through `@tailwindcss/turbopack` | That is what create-next-app 16 sets up. There is no `tailwind.config` file and no `postcss.config.mjs`. |
| ESLint | 9, flat config (`eslint.config.mjs`) | Next 16 removed `next lint`, and `next build` no longer lints, so CI must run `eslint .` itself. |
| @supabase/ssr / supabase-js | 0.12.x / 2.x | Cookie-based sessions for the App Router. |
| Supabase CLI | **one exact version, pinned in `devDependencies`** | CLI 3.0.0 came out on 2 Nov 2026. The 2.x line is still maintained (`npm i -D supabase@v2.stable`). Whichever you pick, everyone and CI must use the same version. |
| Vitest | 5.x + Vite 8 + `@vitejs/plugin-react` 6 + jsdom | Also change `@types/node` to `^24`. create-next-app installs `^20`, which is outside Vitest 5's peer range and can make `npm install` fail. |
| Zod | 4.x | Validates every form, action input and content file. |
| Husky / commitlint | 9.x / 21.x | Local Conventional Commit checks. |

## 1.2 Decisions

| # | Decision | Choice | Why (say this to judges) |
|---|---|---|---|
| D1 | Router | Next.js **App Router**, with route groups `(auth)` and `(game)` | A route group lets one `layout.tsx` protect every game page without changing URLs. |
| D2 | Rendering | **Server Components by default.** `"use client"` only for interaction (forms, timer, play screen) and Realtime. | Less JavaScript in the browser, data is fetched next to the database, and secrets never leave the server. |
| D3 | Writes | **Server Actions** in `src/features/*/actions.ts`. Route Handlers only where a real URL is needed: `/auth/callback`, `/auth/confirm`, `/api/health`. | Typed functions with no hand-written REST layer. Next.js docs say actions are reachable by direct POST, so **every action re-checks the user**. |
| D4 | Language and validation | TypeScript `strict`, Zod 4 on every input | The same schema checks the form and the server. |
| D5 | Auth | Supabase Auth with email + password, Google as an optional second step. `@supabase/ssr` keeps the session in cookies. `src/proxy.ts` refreshes it. | This is the official Supabase pattern for Next.js 16. In Next 16, `middleware.ts` is named `proxy.ts`. |
| D6 | Trusting the session | On the server, check the user with `supabase.auth.getClaims()`. **Never use `getSession()` on the server.** | Supabase docs: `getSession()` reads unverified cookie data, while `getClaims()` verifies the token. |
| D7 | Defence in depth | 4 layers: proxy redirect → `(game)/layout.tsx` guard → guard inside every action and query → **RLS** in Postgres | If one layer has a bug, the next one still blocks access. RLS is the last line and always applies. |
| D8 | API keys | The new **publishable key** (`sb_publishable_…`) in the browser. The **secret key** (`sb_secret_…`) only in `src/lib/supabase/admin.ts`, guarded by `import "server-only"`. | Supabase is deprecating the legacy `anon`/`service_role` keys by the end of 2026, and secret keys are rejected when sent from a browser. |
| D9 | Where scoring happens | Game rules are **pure TypeScript functions** in `src/lib/game/`, unit-tested with Vitest. The server-only engine reads the answer key with the secret key, then calls **one atomic Postgres function, `apply_answer`**, that only the server is allowed to call. | Rules are easy to test and to tune in one file (`config/game.ts`). The database guarantees an answer can never be scored twice, even if two tabs submit at once. |
| D10 | Answer secrecy | The answer key lives in its own table, `question_answers`, which only the quiz author and admins can read. Questions are served **one at a time** with no answer data. After each answer the player only learns "right or wrong". The correct answers appear on the results page **after the attempt ends**. | The browser never holds an answer it hasn't earned, and the database enforces this rather than trusting the UI. |
| D11 | Timer | The **server clock decides.** A question's clock starts the first time the server hands it out. Answers later than the limit + 2 s grace count as wrong. The on-screen timer is display only. | Refreshing the page or editing the browser clock cannot buy extra time. |
| D12 | Hard mode hearts | Stored in `attempts.lives_remaining` and changed only by the server | Hearts can't be faked from DevTools. |
| D13 | Game ID | A **permanent `game_id` per player** (for example `EMBER-4F2A`), created by a database trigger at sign-up, plus a fresh **`attempt_id`** (UUID) for every play. | The trigger works for every sign-up method, including Google, and can't be skipped. *This is how we read "Game ID per login". It can be changed.* We use generic words (STONE, EMBER, PIXEL…) instead of Mojang character names. |
| D14 | Skins | Generated from a seed (by default the Game ID) in `src/lib/identity/skin.ts` as an 8×8 pixel SVG. A small `skins` table lists preset or unlockable looks. | It is deterministic, so the same player looks the same everywhere, needs no image storage, and uses no Mojang assets. |
| D15 | Realtime | **Postgres Changes** on two small tables: `leaderboard_entries` (one board per quiz and mode) and `player_stats` (the global board). A trigger updates both when an attempt ends. The client loads a snapshot, merges events **by `user_id`**, reloads the snapshot on every (re)subscribe and polls while disconnected. | Merging by key makes duplicates impossible. Supabase recommends Broadcast only above about 3,000 concurrent subscribers, which is far beyond our scale, and Postgres Changes respects RLS. Only one hook knows the transport, so switching later touches one file. |
| D16 | Global score | The sum of each player's **best score on each official quiz in each mode**. Community quizzes have their own boards but do not feed the global board. Authors are left off their own quiz's board. | Replaying the same quiz, or building easy quizzes, cannot farm points. |
| D17 | Hard mode death | You keep the points earned before dying (`keepPointsOnDeath` in `config/game.ts`). | Hard mode is risky but never pointless. One flag changes it. |
| D18 | Content | One JSON file per category in `content/quizzes/`, checked by Zod in CI and loaded by `npm run content:seed` (an idempotent upsert keyed by quiz `slug`) | Everyone can add content through small PRs. We avoid a big generated SQL file that would cause merge conflicts. |
| D19 | Database grants | Every migration has **explicit `GRANT`s**, and **RLS is enabled on every table**. Set `auto_expose_new_tables = false` in `supabase/config.toml`. | Supabase changed the cloud default in 2026: new tables are not exposed to the API without a grant. Making local behave like cloud catches a missing grant before deploy. |
| D20 | Testing | Vitest for unit tests and 2 component tests (jsdom), and pgTAP through `supabase test db` for RLS and database functions | The CI test step is real. Vitest cannot render async Server Components, so logic is kept in pure functions that it can test. |
| D21 | Docker | Multi-stage build, `output: "standalone"`, `node:24-slim`, runs as the built-in non-root `node` user. `HEALTHCHECK` uses `node -e fetch(...)` because slim images have no curl. | This follows the official Next.js Docker example, and the final image is small. |
| D22 | Env vars at build time | `NEXT_PUBLIC_*` values are passed as **Docker build args** in CI. The secret key is passed **only when the container starts**. | Next.js freezes `NEXT_PUBLIC_*` into the JavaScript at build time, and secrets must never be baked into an image. |
| D23 | Environments | **Local** (`supabase start` + `npm run dev`) and **one cloud Supabase project** for production. `docker-compose.yml` runs the production image locally against the cloud project. | That's two environments, which is easy to explain. Compose doesn't fight with the Supabase CLI's own containers. |
| D24 | Registries | GHCR is primary (EC2 pulls from it). Docker Hub gets the same tags. Both packages are **public**. | The image contains no secrets, so a public image is safe, and public pulls need no registry password on EC2. |
| D25 | CI/CD | PR checks run on `pull_request` (safe for forks, needs no secrets). The PR title check runs on `pull_request_target`. On merge to `main`: compute the version from Conventional Commits → `supabase db push` → build and push the image with tags `X.Y.Z`, `latest` and `sha-xxxxxxx` → rolling deploy to both EC2 instances through SSM → smoke-test the ALB. | Everything is automatic, one instance updates at a time (no downtime), and rollback just redeploys an older tag. |
| D26 | AWS | 2 × **t3.micro** (x86) in 2 Availability Zones. ALB HTTP :80 → target group HTTP :3000, health check `/api/health`. **SSM instead of SSH** (no port 22). GitHub **OIDC** role (no AWS access keys). The runtime secret lives in SSM Parameter Store (SecureString), copied from GitHub Secrets by the deploy job. | t4g is ARM and would need a multi-arch image. SSM and OIDC mean there are no long-lived keys or open SSH ports to leak. |
| D27 | HTTPS | ACM certificates need a domain we own. Without one, the ALB serves HTTP on its AWS DNS name. | Honest and simple. See question Q2 about getting a free student domain. |
| D28 | Branch names | `<type>/<kebab-name>`, where the type matches the commit type: `feature/` (feat), `fix/`, `chore/`, `ci/`, `docs/`, `test/`, `refactor/` | The brief says `feature/...`. We extend that so the branch prefix always matches the Conventional Commit type (judging criterion 3). |
| D29 | Repo visibility | The repo must be **public**, or the org needs a paid or education Team plan | On GitHub Free, protected branches and rulesets work only on public repositories, and judging criterion 4 needs them. |
| D30 | Next.js "Cache Components" | **Off.** Answer *No* when `create-next-app` asks, and make sure `next.config.ts` has no `cacheComponents: true`. | create-next-app 16.4 turns it on by default. It requires a `<Suspense>` boundary around every cookie read (our auth) and forbids `export const dynamic`. The classic model is simpler to build and explain: pages that read cookies are dynamic automatically. |

## 1.3 Assumptions (easy to change later)

- **A1.** Every page except the landing page, login/signup, the auth routes and `/api/health` needs a login. The landing page shows a server-rendered top 5, so leaderboard tables are readable without login.
- **A2.** A player has one active attempt at a time. Starting a new one marks the old one `abandoned`.
- **A3.** Quizzes can be edited after publishing. A question that has already been played **cannot be deleted** (the foreign key is `RESTRICT`). Old results keep the correct answer and explanation that were true when they were played (the question text shown is the latest version).
- **A4.** Admins are promoted with one SQL line in Supabase Studio (`update profiles set role = 'admin' where game_id = '…'`). There is no "make admin" UI.
- **A5.** Starting numbers (all in `config/game.ts`): easy 10, medium 20 and hard 30 points per correct answer; Normal ×1; Hard ×2 with 3 hearts; up to +50% speed bonus on timed questions; default timer 20 s.
- **A6.** Email confirmation is **off locally** (already `enable_confirmations = false` in `supabase/config.toml`). In the
  cloud project it is **on only if we configure custom SMTP**. Supabase's built-in sender is for testing, with strict limits,
  so otherwise we turn "Confirm email" off for the judged project (see 10-risks).
- **A7.** A quiz has 3 to 50 questions. Each question has 2 to 4 options with ids `a`–`d` and exactly one correct option.
- **A8.** The existing `supabase/config.toml` has `additional_redirect_urls = ["https://127.0.0.1:3000"]` (https by mistake). DB1 changes it to `["http://127.0.0.1:3000/**", "http://localhost:3000/**"]` in the first DB PR.
