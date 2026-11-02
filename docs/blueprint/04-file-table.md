# 4. File-by-file table

**Tags:** FE1, FE2 = frontend · BE1, BE2 = backend · DB1, DB2 = database · OPS = deployment ·
LEAD = the Team Lead (Chaitanya Shah, who also holds one of the other tags; see the name map in
[08-work-plan.md](08-work-plan.md)).

**Primary owner** writes the file and merges changes to it. **Secondary owners** must review any PR that
touches it. `CODEOWNERS` requests their reviews and blocks the merge until at least one owner approves. "All" means
every member.

Paths are relative to the repo root. Rows follow the order of the tree in [03-file-tree.md](03-file-tree.md).

## 4.1 Repo process, content, docs, infra

| Path | What it contains (1–2 lines) | Primary owner | Secondary owner(s) | Domain(s) involved | Notes |
|---|---|---|---|---|---|
| `.github/workflows/pr-checks.yml` | PR workflow on `pull_request`: install, lint, typecheck, Vitest, `next build`, content check, secret scan (TruffleHog), and a database job (`supabase db reset` + `supabase test db`) when `supabase/**` changes. | OPS | LEAD, DB1 | OPS, DB | Needs no secrets (safe for fork PRs). The build uses placeholder `NEXT_PUBLIC_*` values. The secret-scan job checks out with `fetch-depth: 0` so it can scan the PR's commits. |
| `.github/workflows/pr-title.yml` | Checks that the PR title is a Conventional Commit (`amannn/action-semantic-pull-request@v6`) on `pull_request_target`. | OPS | LEAD | OPS | Must **never check out PR code**, because `pull_request_target` runs with the base repo's token. |
| `.github/workflows/deploy.yml` | On push to `main`: compute and push the semver tag, `supabase db push`, `npm run content:seed` (production), build and push images to GHCR and Docker Hub (`X.Y.Z`, `latest`, `sha-xxxxxxx`), rolling deploy via SSM, ALB smoke test, GitHub Release with notes. | OPS | LEAD, DB1 | OPS, DB, BE | Uses GitHub OIDC for AWS. `concurrency: deploy` so two deploys never overlap. After the first push, set the GHCR package to **public** once (new packages start private). |
| `.github/workflows/rollback.yml` | Manual `workflow_dispatch` with input `image_tag`. Redeploys that existing image through the same SSM rolling steps. | OPS | LEAD | OPS | Does not roll back the database, so migrations must stay backward compatible (see 10-risks). |
| `.github/ISSUE_TEMPLATE/bug_report.md` | Bug template: steps, expected vs actual, screenshots, browser/device. | LEAD | FE1 | Process | |
| `.github/ISSUE_TEMPLATE/feature_request.md` | Feature template: user story, acceptance criteria, domain labels. | LEAD | BE1 | Process | |
| `.github/pull_request_template.md` | PR body with What, Why and How tested, linked issue, screenshots, and an author checklist (Conventional title, tests, no secrets, docs updated). | LEAD | OPS | Process | A required deliverable. |
| `.github/CODEOWNERS` | Maps folders to reviewer GitHub handles, following the owner columns of this table. | LEAD | OPS | Process | Code owners need **write access** to the repo. Turn on "Require review from Code Owners". |
| `.github/dependabot.yml` | Weekly npm and GitHub Actions update PRs, grouped, using the `chore(deps):` prefix. | OPS | LEAD | OPS | |
| `.husky/commit-msg` | Runs `npx --no -- commitlint --edit $1` to reject non-conventional commit messages. | OPS | LEAD | OPS | |
| `.husky/pre-commit` | Runs a fast `eslint` + `prettier --check` on staged files and `tsc --noEmit`. | OPS | LEAD | OPS | Keep it under about 10 s or people will skip it. |
| `content/README.md` | How to write a quiz JSON file: fields, rules, an example, and how to run `npm run content:check`. | DB2 | LEAD | DB, Content | |
| `content/quizzes/mobs.json` | Library quizzes for the Mobs category (several quizzes, mixed difficulty). | FE1 | DB2 | Content | Each member owns one category file, so everyone gets content PRs. |
| `content/quizzes/biomes.json` | Library quizzes for Biomes. | FE2 | DB2 | Content | |
| `content/quizzes/redstone.json` | Library quizzes for Redstone. | BE1 | DB2 | Content | |
| `content/quizzes/crafting.json` | Library quizzes for Crafting and Smelting. | BE2 | DB2 | Content | |
| `content/quizzes/enchanting-brewing.json` | Library quizzes for Enchanting and Brewing. | DB1 | DB2 | Content | |
| `content/quizzes/nether-end.json` | Library quizzes for the Nether and the End. | DB2 | DB1 | Content | |
| `content/quizzes/history-updates.json` | Library quizzes on game history and updates. | OPS | DB2 | Content | |
| `content/quizzes/speedrun-trivia.json` | Library quizzes on speedrun trivia. | LEAD | DB2 | Content | |
| `docs/blueprint/README.md` | Index of this plan, how to use it, and the open questions. | LEAD | All | Process | |
| `docs/blueprint/01-decisions.md` | Section 1: versions, decisions and assumptions. | LEAD | All | All | |
| `docs/blueprint/02-database.md` | Section 2: tables, RLS, functions, Realtime, seed. | DB1 | DB2, BE1 | DB | |
| `docs/blueprint/03-file-tree.md` | Section 3: the full tree and folder rules. | LEAD | All | All | Update it in the same PR when you add a file. |
| `docs/blueprint/04-file-table.md` | Section 4: this table. | LEAD | All | All | Update it in the same PR when you add a file. |
| `docs/blueprint/05-cross-domain.md` | Section 5: files that need two domains, plus their agreed interfaces. | LEAD | BE1, DB1 | All | |
| `docs/blueprint/06-contracts.md` | Section 6: shared types, actions, channels, routes, env vars. | BE1 | All | All | Changing a contract needs approval from the affected owners. |
| `docs/blueprint/07-extension-points.md` | Section 7: where to add modes, boosters, achievements, daily challenges, categories. | BE1 | DB2 | BE, DB | |
| `docs/blueprint/08-work-plan.md` | Section 8: branch-by-branch plan for each member, by week. | LEAD | All | Process | |
| `docs/blueprint/09-judging-map.md` | Section 9: judging criteria → proof files → demo steps. | LEAD | OPS | All | |
| `docs/blueprint/10-risks.md` | Section 10: top risks and how the structure avoids them. | LEAD | All | All | |
| `docs/demo-script.md` | Minute-by-minute demo for judges: two browsers, live board, hard mode death, ALB instance switching, rollback. | LEAD | OPS, FE1 | All | Rehearse it twice before judging. |
| `infra/README.md` | AWS overview: diagram, order of setup steps, links to the numbered guides, estimated cost. | OPS | LEAD | OPS | |
| `infra/aws/01-network.md` | VPC choice (the default VPC is fine), 2 public subnets in 2 AZs, internet gateway, and why there is no NAT (cost). | OPS | — | OPS | |
| `infra/aws/02-security-groups.md` | `alb-sg`: 80 (and 443) from `0.0.0.0/0`. `app-sg`: 3000 **only from `alb-sg`**. No port 22. All outbound allowed. | OPS | — | OPS | |
| `infra/aws/03-iam.md` | GitHub OIDC provider, the deploy role (assumed only from `main`), the EC2 instance role, admin users with MFA, and **no root usage**. | OPS | LEAD | OPS | |
| `infra/aws/04-ec2.md` | 2 × t3.micro running Amazon Linux 2023, one per AZ, tagged `App=quiztopia`, with user data, an instance profile and IMDSv2. | OPS | — | OPS | |
| `infra/aws/05-alb.md` | Internet-facing ALB, listener HTTP:80 → target group HTTP:3000. Health check `/api/health`: interval 10 s, timeout 5 s, healthy 2, unhealthy 2, success code 200. Deregistration delay 30 s. | OPS | BE2 | OPS, BE | AWS defaults are 30 s / 5 s / 5 / 2 / 200 and 300 s. We shorten them so failures and deploys show up faster. |
| `infra/aws/06-teardown.md` | Cost-safety checklist: delete the ALB, target group, instances, unattached public IPv4 addresses, parameters, roles; set a budget alarm. | OPS | LEAD | OPS | Public IPv4 addresses cost $0.005 per hour each. |
| `infra/iam/github-oidc-trust-policy.json` | Trust policy: `aud = sts.amazonaws.com` and `sub = repo:RCOEM-Google-DSC/Quiztopi-A:ref:refs/heads/main`. | OPS | LEAD | OPS | Only `main` can deploy. If a job ever uses a GitHub `environment:`, the token's `sub` becomes `repo:…:environment:<name>`, and this policy must change to match. |
| `infra/iam/github-deploy-policy.json` | Least privilege: `ssm:SendCommand` on `AWS-RunShellScript` and on instances tagged `App=quiztopia`; `ssm:ListCommandInvocations`; `ssm:PutParameter` on one parameter; `elasticloadbalancing:RegisterTargets/DeregisterTargets/DescribeTargetHealth` on one target group. | OPS | LEAD | OPS | No `*:*` anywhere. |
| `infra/iam/ec2-instance-policy.json` | Instance role: the AWS managed `AmazonSSMManagedInstanceCore` + `ssm:GetParameter` on `/quiztopia/prod/*`. | OPS | — | OPS | |
| `infra/scripts/ec2-user-data.sh` | First boot: install and enable Docker, check the SSM agent, create `/opt/quiztopia`. | OPS | — | OPS | Must be saved with **LF** line endings (see `.gitattributes`). |
| `infra/scripts/deploy-on-instance.sh` | Run via SSM: read the secret from Parameter Store, get the instance id with IMDSv2, `docker pull`, replace the container, wait for local `/api/health`. | OPS | BE2 | OPS, BE | Passes `INSTANCE_ID`, `APP_VERSION` and `GIT_COMMIT_SHA` into the container. |
| `infra/scripts/rolling-deploy.sh` | Runs on the GitHub runner: for each instance in the target group, deregister, wait, run `deploy-on-instance.sh` through SSM, register, wait until healthy. | OPS | LEAD | OPS | Shared by `deploy.yml` and `rollback.yml`, so a rollback is the same tested path. |
| `infra/scripts/smoke-test-alb.sh` | Calls the ALB `/api/health` about 20 times. Fails unless it sees the new version **and two different instance ids**. | OPS | BE2 | OPS | This is the load-balancing proof used in the demo. |
| `public/textures/dirt.svg` | Original 16×16 pixel dirt tile (SVG), used as a CSS background. | FE1 | FE2 | FE | Hand-made or generated, never copied from the game. |
| `public/textures/grass-top.svg` | Original grass-top strip for headers and panels. | FE1 | FE2 | FE | |
| `public/textures/stone.svg` | Original stone tile for panels and buttons. | FE1 | FE2 | FE | |
| `public/textures/planks.svg` | Original wooden planks tile for cards. | FE1 | FE2 | FE | |
| `public/textures/obsidian.svg` | Original dark tile for the Hard mode and You Died theme. | FE1 | FE2 | FE | |
| `scripts/seed-content.ts` | Reads `content/quizzes/*.json`, validates it with `quiz-file-schema.ts`, and upserts quizzes, questions and answer keys with the secret key. Run with `npm run content:seed`. | DB2 | BE2 | DB, BE | Idempotent. Runs with `tsx`. Needs `SUPABASE_SECRET_KEY` in `.env.local`. |
| `scripts/check-content.ts` | Validation only, no database: schema, unique slugs, 2–4 options, exactly one correct answer. Run in CI. | DB2 | OPS | DB, OPS | Gives content PRs a real check. |

## 4.2 `src/proxy.ts` and routes (`src/app/`)

| Path | What it contains (1–2 lines) | Primary owner | Secondary owner(s) | Domain(s) involved | Notes |
|---|---|---|---|---|---|
| `src/proxy.ts` | Next.js 16 Proxy (formerly middleware). Calls `updateSession()` to refresh the Supabase cookie, sends logged-out users from protected paths to `/login?next=…`, and sends logged-in users away from `/login` and `/signup`. | BE1 | OPS | BE | The `matcher` skips `_next/static`, `_next/image`, image files and **`/api/health`**. Runs on Node.js (Edge is not supported in `proxy`). |
| `src/app/layout.tsx` | Root layout: `<html>`, pixel fonts from `lib/fonts.ts`, global CSS, metadata, dirt background. | FE1 | — | FE | No data fetching here. |
| `src/app/page.tsx` | Public landing page: hero, how-to-play, mode cards, featured quizzes and a server-rendered top 5, plus a "Play now" call to action. | FE1 | BE2 | FE, BE | Uses public reads only, so it works logged out. |
| `src/app/globals.css` | `@import "tailwindcss";` plus the `@theme` design tokens (block colours, pixel shadows, font variables) and texture utility classes. | FE1 | FE2 | FE | Tailwind v4 has no config file; tokens go in `@theme`. |
| `src/app/icon.svg` | Favicon: an original pixel block. | FE1 | — | FE | |
| `src/app/not-found.tsx` | Themed 404 ("This chunk hasn't loaded"). | FE1 | — | FE | |
| `src/app/error.tsx` | Root error boundary (client component) with a retry button. | FE1 | — | FE | |
| `src/app/global-error.tsx` | Last-resort error page when the root layout itself fails. Must render its own `<html>` and `<body>`. | FE1 | — | FE | |
| `src/app/(auth)/layout.tsx` | Centred panel layout for login and signup, without the hotbar. | FE1 | — | FE | |
| `src/app/(auth)/login/page.tsx` | Renders `LoginForm` and reads the `next` and `error` search params (awaited, Next 16). | FE1 | BE1 | FE, BE | |
| `src/app/(auth)/signup/page.tsx` | Renders `SignupForm`, with an optional "Continue with Google" button. | FE1 | BE1 | FE, BE | |
| `src/app/auth/callback/route.ts` | GET handler: `exchangeCodeForSession(code)` for Google OAuth (and PKCE email links), then redirects to a **safe** `next` path. | BE1 | DB1 | BE | Only relative `next` paths are allowed (no open redirect). |
| `src/app/auth/confirm/route.ts` | GET handler: `verifyOtp({ type, token_hash })` for email confirmation links, then redirects. | BE1 | DB1 | BE | Needs the cloud "Confirm signup" email template to link to `/auth/confirm?token_hash={{ .TokenHash }}&type=email`. |
| `src/app/(game)/layout.tsx` | Protected shell: calls `requireUser()`, loads the player profile, renders `SiteHeader` + `Hotbar`. | FE1 | BE1 | FE, BE | Layer 2 of the auth defence. Every query re-checks anyway. |
| `src/app/(game)/loading.tsx` | Shared loading screen ("Generating terrain…" + `BlockSpinner`). | FE1 | FE2 | FE | |
| `src/app/(game)/error.tsx` | Shared error boundary for game pages, with a retry button and a link home. | FE1 | FE2 | FE | |
| `src/app/(game)/quizzes/page.tsx` | Quiz catalogue: reads category, difficulty, search and tab (library or community) from `searchParams`, calls `listQuizzes()`, renders `QuizFilters` + `QuizGrid`. | FE2 | BE2 | FE, BE | Filters live in the URL so they can be shared. |
| `src/app/(game)/quizzes/[quizId]/page.tsx` | Quiz detail: info, `ModePicker` (Normal or Hard), Play button, and the live per-quiz leaderboard with Normal and Hard tabs. | FE2 | FE1, BE2 | FE, BE | |
| `src/app/(game)/play/[attemptId]/page.tsx` | Calls `getPlayState(attemptId)`. Redirects to results if the attempt has ended, otherwise renders `PlayScreen`. | FE2 | BE1 | FE, BE | Safe to refresh: all state is on the server. |
| `src/app/(game)/results/[attemptId]/page.tsx` | Calls `getAttemptResult()` and renders `ResultSummary` + `AnswerReviewList`, plus Play again and Leaderboard links. | FE2 | BE2 | FE, BE | 404 if the attempt is not yours or has not ended. |
| `src/app/(game)/leaderboard/page.tsx` | Global live leaderboard (top 50) plus "your rank" card. | FE1 | BE2 | FE, BE | |
| `src/app/(game)/profile/page.tsx` | Your profile: `ProfileCard` (Game ID, skin, name edit), `StatsGrid`, `SkinPicker`, `AttemptHistory`. | FE1 | BE2 | FE, BE | |
| `src/app/(game)/players/[gameId]/page.tsx` | Public read-only profile of another player, opened from a leaderboard row. | FE1 | BE2 | FE, BE | Shows no private data. |
| `src/app/(game)/builder/page.tsx` | "My quizzes": list, status badges, New quiz button. | FE2 | BE2 | FE, BE | |
| `src/app/(game)/builder/new/page.tsx` | Small form (title, category, difficulty) that calls `createQuiz`, which redirects to the editor. | FE2 | BE2 | FE, BE | |
| `src/app/(game)/builder/[quizId]/page.tsx` | Full editor: loads `getQuizForEdit()` (owner or admin only) and renders `QuizEditor`. | FE2 | BE2 | FE, BE | 404 for non-owners. |
| `src/app/(game)/admin/layout.tsx` | Calls `requireAdmin()` and shows the admin sub-navigation. | BE2 | FE1 | BE, FE | Non-admins get a 404, so the page's existence isn't revealed. |
| `src/app/(game)/admin/page.tsx` | Admin overview: counts (players, quizzes, attempts today) and recent activity. | FE1 | BE2 | FE, BE | |
| `src/app/(game)/admin/quizzes/page.tsx` | Moderation table for all quizzes: publish or unpublish, mark official, open in editor, delete draft. | FE1 | BE2 | FE, BE | |
| `src/app/api/health/route.ts` | `GET` → `200 { status, version, commit, instanceId, uptimeSec, time }`. `export const dynamic = "force-dynamic"` so it is never prerendered. | BE2 | OPS | BE, OPS | **Shallow on purpose:** it does not call Supabase. If Supabase is down, every instance would fail and the ALB would route to all of them anyway (it fails open). |

## 4.3 Shared components and feature folders

| Path | What it contains (1–2 lines) | Primary owner | Secondary owner(s) | Domain(s) involved | Notes |
|---|---|---|---|---|---|
| `src/components/ui/PixelButton.tsx` | Blocky button with variants (stone, grass, danger, gold) and a pressed "click" state. Supports `loading` and `disabled`. | FE1 | FE2 | FE | Visible keyboard focus ring. |
| `src/components/ui/PixelPanel.tsx` | Bevelled container (inventory-window look) with an optional title bar. | FE1 | FE2 | FE | |
| `src/components/ui/PixelInput.tsx` | Text input with label, hint and error text, wired for accessibility. | FE1 | FE2 | FE | |
| `src/components/ui/PixelSelect.tsx` | Native `<select>` styled to match (used for filters and the builder). | FE1 | FE2 | FE | Native select works well on mobile. |
| `src/components/ui/Badge.tsx` | Small label for difficulty, mode, status and "Official". | FE1 | FE2 | FE | |
| `src/components/ui/HeartBar.tsx` | Row of pixel hearts (full or empty) with a shake animation when a heart is lost. Hidden when lives are unlimited. | FE1 | FE2 | FE | Respects `prefers-reduced-motion`. Has a component test. |
| `src/components/ui/XpBar.tsx` | Green XP-style progress bar (question progress and score). | FE1 | FE2 | FE | |
| `src/components/ui/BlockSpinner.tsx` | Loading indicator made of animated blocks. | FE1 | — | FE | |
| `src/components/ui/Skeleton.tsx` | Placeholder blocks for loading lists and tables. | FE1 | — | FE | |
| `src/components/ui/EmptyState.tsx` | "Nothing here yet" panel with an icon and an optional action. | FE1 | — | FE | |
| `src/components/ui/ErrorState.tsx` | Friendly error panel with a retry callback. | FE1 | — | FE | |
| `src/components/ui/FormMessage.tsx` | Shows `ActionResult` errors and successes under forms. | FE1 | BE2 | FE, BE | Reads the `ActionError` shape from `lib/action-result.ts`. |
| `src/components/layout/Hotbar.tsx` | Bottom nav on mobile, top bar on desktop, styled like a 9-slot hotbar. Highlights the active route. | FE1 | — | FE | Nav items come from `config/site.ts`. |
| `src/components/layout/SiteHeader.tsx` | Logo, player chip (skin + Game ID) and `UserMenu`. | FE1 | — | FE | |
| `src/components/layout/UserMenu.tsx` | Dropdown with Profile, My quizzes, Admin (admins only) and Log out (a form posting to the `signOut` action). | FE1 | BE1 | FE, BE | |
| `src/components/layout/SiteFooter.tsx` | Footer with the app version and the "not affiliated with Mojang" notice. | FE1 | — | FE | |
| `src/components/skin/SkinAvatar.tsx` | Draws the 8×8 SVG face from `generateSkin(seed, skinId)` at any size. | FE1 | BE1 | FE, BE | Pure render. The same seed always gives the same face. |
| `src/features/auth/actions.ts` | Server actions `signUp`, `signIn`, `signInWithGoogle`, `signOut`, each validated with `auth/schemas.ts`. | BE1 | FE1 | BE | Returns `ActionResult` or redirects. |
| `src/features/auth/schemas.ts` | Zod schemas: email, password (8+ characters), display name (3–20 characters, letters, digits and `_`). | BE1 | FE1 | BE, FE | Shared by the forms and the actions. |
| `src/features/auth/components/LoginForm.tsx` | Client form using `useActionState(signIn)`, with pending state and error display. | FE1 | BE1 | FE | |
| `src/features/auth/components/SignupForm.tsx` | Client form using `useActionState(signUp)`. Shows "check your email" when confirmation is needed. | FE1 | BE1 | FE | |
| `src/features/auth/components/GoogleButton.tsx` | Button that calls `signInWithGoogle`. Hidden when Google is not configured. | FE1 | BE1 | FE | |
| `src/features/quizzes/queries.ts` | Server-only reads: `listQuizzes(filters)`, `getQuiz(quizId)`, `listCategories()`, `getFeaturedQuizzes()`. | BE2 | DB1 | BE, DB | Uses the session client, so RLS applies. Returns the `domain.ts` types. |
| `src/features/quizzes/components/QuizCard.tsx` | Card with cover texture, title, category, difficulty badge, question count and an "Official" badge. | FE2 | FE1 | FE | Has a component test. |
| `src/features/quizzes/components/QuizGrid.tsx` | Responsive grid of `QuizCard`s, with empty and loading states. | FE2 | — | FE | |
| `src/features/quizzes/components/QuizFilters.tsx` | Category, difficulty and search controls that update the URL search params. | FE2 | — | FE | Client component using `useRouter` + `useSearchParams`. |
| `src/features/quizzes/components/ModePicker.tsx` | Normal and Hard mode cards built from the mode registry, plus the Start button (calls `startAttempt`). | FE2 | BE1 | FE, BE | Reads modes from `lib/game/modes`. |
| `src/features/play/actions.ts` | Server actions `startAttempt`, `submitAnswer`, `abandonAttempt`. Thin wrappers: auth check → Zod → `lib/game/engine.ts`. | BE1 | DB2 | BE, DB | |
| `src/features/play/queries.ts` | `getPlayState(attemptId)`: calls the engine, which serves the current question and stamps its start time. | BE1 | DB2 | BE, DB | Server-only. |
| `src/features/play/components/PlayScreen.tsx` | Client game loop: shows the question, submits the answer, shows feedback, then `router.refresh()` loads the next question. Shows hearts, score and progress. | FE2 | BE1 | FE, BE | The question card has `key={question.id}`, so its state resets on every question. |
| `src/features/play/components/QuestionCard.tsx` | The prompt and 2–4 option buttons. Buttons lock after the answer is sent. Keyboard shortcuts 1–4. | FE2 | FE1 | FE | |
| `src/features/play/components/QuestionTimer.tsx` | Countdown bar from `remainingMs`. When it hits zero it auto-submits `optionId: null`. | FE2 | BE1 | FE, BE | Display only. The server decides. |
| `src/features/play/components/AnswerFeedback.tsx` | Short right or wrong overlay with points gained or a heart lost. Never shows the correct option. | FE2 | — | FE | |
| `src/features/play/components/YouDiedScreen.tsx` | Hard mode game-over screen: score, a "Respawn" (play again) button and a results link. | FE2 | FE1 | FE | |
| `src/features/results/queries.ts` | `getAttemptResult(attemptId)`: the attempt + `attempt_answers` + the question text, through the session client (RLS reveals answers only after the attempt ends). | BE2 | DB1 | BE, DB | |
| `src/features/results/components/ResultSummary.tsx` | Final score, correct out of total, accuracy, mode, hearts left, and a "New best!" badge. | FE2 | — | FE | |
| `src/features/results/components/AnswerReviewList.tsx` | Each question with your choice and the correct choice highlighted, plus the explanation if there is one. | FE2 | — | FE | |
| `src/features/leaderboard/queries.ts` | `getGlobalLeaderboard(limit)`, `getQuizLeaderboard(quizId, mode, limit)`, `getMyRank(scope)`. | BE2 | DB2 | BE, DB | Used for the first render and for the hook's resync. |
| `src/features/leaderboard/merge.ts` | Pure functions: `upsertRow(rows, row, topN)` (replace by `userId`, sort by score desc then `achievedAt` asc, cut to top N) and `toRow(payload)`. | FE1 | BE2 | FE | Unit-tested. **This is why duplicates can't happen.** |
| `src/features/leaderboard/useLiveLeaderboard.ts` | Client hook: subscribes to the channel for a scope, merges events, reloads the snapshot on every `SUBSCRIBED`, polls while disconnected, `removeChannel` on unmount. | FE1 | DB2, BE2 | FE, DB, BE | The only file that knows the Realtime transport. |
| `src/features/leaderboard/components/LiveLeaderboard.tsx` | Client wrapper: takes `initialRows` from the server and renders `LeaderboardTable` + `ConnectionBadge`. | FE1 | — | FE | |
| `src/features/leaderboard/components/LeaderboardTable.tsx` | Ranked rows (rank, skin, name, Game ID, score) with a small highlight animation when a row changes, and your own row pinned. | FE1 | — | FE | Rows use `key={userId}`, so React moves them instead of re-creating them. |
| `src/features/leaderboard/components/ConnectionBadge.tsx` | "LIVE" (green), "Reconnecting…" (yellow) or "Offline – refreshing every 15 s" (red). | FE1 | — | FE | Makes the connection state visible to judges. |
| `src/features/profile/actions.ts` | `updateProfile({ displayName?, skinId? })`. | BE2 | DB1 | BE, DB | The column grant also limits it at the database level. |
| `src/features/profile/queries.ts` | `getMyProfile()`, `getMyStats()`, `getAttemptHistory(page)`, `getPublicPlayer(gameId)`. | BE2 | DB1 | BE, DB | |
| `src/features/profile/schemas.ts` | Zod schema for profile edits. | BE2 | FE1 | BE | |
| `src/features/profile/components/ProfileCard.tsx` | Big skin, display name (editable inline), Game ID with a copy button, member since. | FE1 | — | FE | |
| `src/features/profile/components/StatsGrid.tsx` | Total points, quizzes completed, attempts, Hard mode deaths, accuracy. | FE1 | — | FE | |
| `src/features/profile/components/AttemptHistory.tsx` | Paginated table of past attempts (quiz, mode, score, status, date) linking to results. | FE1 | — | FE | |
| `src/features/profile/components/SkinPicker.tsx` | Grid of preset skins rendered with `SkinAvatar`. Choosing one calls `updateProfile`. | FE1 | BE2 | FE, BE | |
| `src/features/builder/actions.ts` | `createQuiz`, `saveQuiz` (calls the `save_quiz` RPC), `setQuizStatus`, `deleteQuiz`. | BE2 | DB2 | BE, DB | Session client, so RLS applies. Turns a foreign-key error into "This question has been played and can't be deleted". |
| `src/features/builder/queries.ts` | `getMyQuizzes()`, `getQuizForEdit(quizId)` (includes the answer keys, owner or admin only). | BE2 | DB1 | BE, DB | |
| `src/features/builder/schemas.ts` | Zod `QuizDraftInput`: 3–50 questions, 2–4 options, a correct option that must exist, timer 5–120 s or empty. Publishing needs a complete quiz. | BE2 | FE2 | BE, FE | Shares option rules with `lib/content/quiz-file-schema.ts`. |
| `src/features/builder/components/MyQuizList.tsx` | Table or cards of your quizzes with status, question count, last edited and edit or delete actions. | FE2 | — | FE | |
| `src/features/builder/components/QuizEditor.tsx` | Client editor: quiz fields, a question list (add, reorder, remove), save with dirty-state warning, publish. | FE2 | BE2 | FE, BE | Validates with the same Zod schema before sending. |
| `src/features/builder/components/QuestionEditor.tsx` | One question: prompt, 2–4 options, a radio for the correct option, optional timer and explanation. | FE2 | — | FE | |
| `src/features/builder/components/PublishToggle.tsx` | Draft or published switch with a confirmation, calling `setQuizStatus`. | FE2 | BE2 | FE, BE | |
| `src/features/admin/actions.ts` | `adminSetQuizStatus`, `adminSetOfficial` (secret-key client after `requireAdmin()`), `adminDeleteQuiz`. | BE2 | DB1 | BE, DB | Every action calls `requireAdmin()` first. |
| `src/features/admin/queries.ts` | `getAdminStats()`, `adminListQuizzes(filters)`. | BE2 | DB1 | BE, DB | |
| `src/features/admin/components/AdminStats.tsx` | Stat tiles for the admin overview. | FE1 | — | FE | |
| `src/features/admin/components/AdminQuizTable.tsx` | Sortable table with moderation buttons. | FE1 | BE2 | FE, BE | |

## 4.4 `lib`, `config`, `types`, database, tests, root files

| Path | What it contains (1–2 lines) | Primary owner | Secondary owner(s) | Domain(s) involved | Notes |
|---|---|---|---|---|---|
| `src/lib/supabase/client.ts` | `createClient()` for the browser: `createBrowserClient(url, publishableKey)` from `@supabase/ssr`. | BE1 | FE1 | BE, FE | Used by client components (the Realtime hook). |
| `src/lib/supabase/server.ts` | `createClient()` for Server Components, actions and route handlers: `createServerClient` with `cookies: { getAll, setAll }` over `await cookies()`. | BE1 | DB1 | BE | Make a new client per request. Never share one between users. |
| `src/lib/supabase/proxy.ts` | `updateSession(request)`: the official helper that refreshes the auth cookie and returns `{ response, claims }`. | BE1 | OPS | BE | **No code between `createServerClient` and `getClaims()`.** Supabase warns this causes random logouts. |
| `src/lib/supabase/admin.ts` | `createAdminClient()` using `SUPABASE_SECRET_KEY`. Starts with `import "server-only"`. | BE1 | DB2, OPS | BE, DB | **Bypasses RLS.** Allowed only in `lib/game/engine.ts`, `features/admin/actions.ts` and `scripts/`. |
| `src/lib/auth/guards.ts` | `getOptionalUser()`, `requireUser()` (redirects to `/login`), `requireAdmin()` (`notFound()` for non-admins). Built on `getClaims()`. | BE1 | BE2 | BE | Called at the top of every action and query. |
| `src/lib/game/types.ts` | Interfaces `GameMode`, `ModeRules`, `BoosterDefinition`, `GradeInput`, `GradeOutcome`. | BE1 | DB2 | BE | A contract file (see 06-contracts). |
| `src/lib/game/scoring.ts` | Pure `scoreAnswer({ isCorrect, difficulty, rules, timeLimitMs, timeTakenMs })` → points (base × multiplier + speed bonus). | BE1 | — | BE | Unit-tested. No I/O. |
| `src/lib/game/lives.ts` | Pure `applyLives(rules, livesBefore, isCorrect)` and `isOutOfLives(lives)`. | BE1 | — | BE | Unit-tested. |
| `src/lib/game/timer.ts` | Pure `effectiveTimeLimitSec(rules, question, quiz)` and `isTimedOut(elapsedMs, limitSec, graceMs)`. | BE1 | — | BE | Unit-tested. |
| `src/lib/game/engine.ts` | Server-only orchestration: `startAttempt`, `getPlayState`, `gradeAndApply`. Calls the DB functions (`start_attempt`, `serve_current_question`, `get_grading_context`, `apply_answer`) and the pure rules. | BE1 | DB2 | BE, DB | `import "server-only"`. The only game code that touches the database. |
| `src/lib/game/modes/index.ts` | `MODE_REGISTRY`, `getMode(id)`, `listModes()`, and the `ModeId` type. | BE1 | FE2 | BE | Adding a mode = one new file + one line here. |
| `src/lib/game/modes/normal.ts` | Normal mode: unlimited lives, ×1, optional timer. | BE1 | — | BE | Numbers come from `config/game.ts`. |
| `src/lib/game/modes/hard.ts` | Hard mode: 3 hearts, ×2, timer always on, keeps points on death. | BE1 | — | BE | |
| `src/lib/game/boosters/index.ts` | `BOOSTER_REGISTRY` (empty for now) and `getBooster(id)`. | BE1 | — | BE | An extension point. |
| `src/lib/game/boosters/README.md` | How boosters will plug into the engine hooks, with examples (50/50, skip, extra heart, double points). | BE1 | DB2 | BE | |
| `src/lib/identity/game-id.ts` | `GAME_ID_PATTERN` (`^[A-Z]{3,8}-[0-9A-F]{4}$`), `isValidGameId()`, `normalizeGameId()` (trim + uppercase, for search and URLs). | BE1 | DB2 | BE, DB | Must match the format made by the SQL `generate_game_id()`. |
| `src/lib/identity/skin.ts` | Pure `generateSkin(seed, skinId)` → an 8×8 colour grid from a seeded random generator and the skin palette. | BE1 | FE1 | BE, FE | Deterministic. Unit-tested. |
| `src/lib/content/quiz-file-schema.ts` | Zod schema for one category JSON file (category, quizzes, questions, options, correct answer, explanation). | DB2 | BE2 | DB, BE | Used by both scripts and `content-files.test.ts`. |
| `src/lib/realtime/channels.ts` | Channel names and table/filter config for each leaderboard scope (see 06-contracts). | DB2 | FE1 | DB, FE | A contract file. |
| `src/lib/env.ts` | Zod-checked env: `publicEnv` (`NEXT_PUBLIC_*`) and `serverEnv()` (the secret key, version and instance id, server-only). Fails fast with a clear message. | BE1 | OPS | BE, OPS | Placeholder values must pass in CI builds. |
| `src/lib/action-result.ts` | `ActionResult<T>` type and the `ok()`, `fail()`, `fromZodError()`, `fromPostgrestError()` helpers. | BE2 | BE1, FE1 | BE, FE | Every action returns this shape. |
| `src/lib/fonts.ts` | `next/font/google`: `Press_Start_2P` (headings) and `Silkscreen` (UI text), both `weight: "400"`, exposed as CSS variables. | FE1 | — | FE | Fonts are self-hosted at build time. Nothing loads from Google at runtime. |
| `src/lib/utils.ts` | `cn()` class joiner, `formatScore()`, `formatDuration()`, `safeRedirectPath()`. | FE1 | BE1 | FE, BE | |
| `src/config/game.ts` | **All tunable numbers:** points per difficulty, multipliers, hearts, timers, grace, speed bonus, leaderboard size, quiz limits. | BE1 | DB2, FE2 | BE | A contract file. Change numbers here only. |
| `src/config/routes.ts` | Route builders (`routes.quiz(id)` and so on), plus the `PUBLIC_PATHS` and `AUTH_PATHS` lists used by `proxy.ts`. | BE1 | FE1 | BE, FE | One place to see who can open what. |
| `src/config/site.ts` | App name, description, hotbar nav items and footer links. | FE1 | — | FE | |
| `src/types/database.types.ts` | **Generated** by `npm run db:types` (`supabase gen types --lang typescript --local`). Never edit it by hand. | DB1 | DB2 | DB | Regenerate in the same PR as every migration. CI checks it is up to date. |
| `src/types/domain.ts` | Shared app types: `Profile`, `QuizSummary`, `PublicQuestion`, `PlayState`, `AnswerResult`, `AttemptResult`, `LeaderboardRow`… | BE1 | All | All | A contract file, written first (see 06-contracts). |
| `supabase/.gitignore` | (exists) Ignores `.branches`, `.temp` and local env files. | DB1 | — | DB | |
| `supabase/config.toml` | (exists) Local Supabase settings. To change: `auto_expose_new_tables = false`, redirect URLs (assumption A8), Google provider using `env(...)` secrets. | DB1 | BE1 | DB, BE | Never put a real secret in it. Use `env(NAME)`. |
| `supabase/seed.sql` | Local-only fixtures, loaded by `supabase db reset`. It starts as a comment explaining where the real data comes from. | DB2 | DB1 | DB | Never runs in production. Categories and skins live in a migration; library quizzes come from `content/`. |
| `supabase/migrations/20261103000100_core_tables.sql` | `categories`, `skins`, `profiles`, `player_stats` with constraints, indexes and grants, plus the initial category and skin rows (reference data). | DB1 | DB2 | DB | Create real names with `supabase migration new`. |
| `supabase/migrations/20261103000200_quiz_tables.sql` | `quizzes`, `questions` (deferrable unique position), `question_answers`, with grants. | DB1 | DB2 | DB | |
| `supabase/migrations/20261103000300_attempt_tables.sql` | `attempts` (with the partial unique index), `attempt_answers`, `leaderboard_entries`, with grants. | DB1 | DB2 | DB | |
| `supabase/migrations/20261103000400_rls_policies.sql` | Enable RLS on every table, `is_admin()`, all the policies in 02-database, and the column-level grants. | DB1 | BE1 | DB, BE | Reviewed by BE1, because the engine depends on what is blocked. |
| `supabase/migrations/20261103000500_identity_triggers.sql` | `generate_game_id`, `handle_new_user` + its trigger on `auth.users`, `sync_player_display`, `touch_updated_at`, `update_question_count`. | DB2 | DB1 | DB | Test sign-up straight away. A broken trigger blocks every sign-up. |
| `supabase/migrations/20261103000600_game_functions.sql` | `start_attempt`, `serve_current_question`, `get_grading_context`, `apply_answer` (service role only), and the `on_attempt_finished` trigger. | DB2 | BE1 | DB, BE | The most important cross-domain file (see 05). |
| `supabase/migrations/20261103000700_builder_rpc.sql` | `save_quiz(p_quiz_id, p_payload)` (`security invoker`, executable by `authenticated`) and the `enforce_publish_rules` trigger that blocks publishing incomplete quizzes. | DB1 | DB2, BE2 | DB, BE | DB1 owns it to balance the database workload (see 08). |
| `supabase/migrations/20261103000800_realtime.sql` | Adds `leaderboard_entries` and `player_stats` to the `supabase_realtime` publication. | DB2 | FE1 | DB, FE | |
| `supabase/tests/001_rls_answer_key.test.sql` | pgTAP: as a normal player you cannot read `question_answers`, other people's attempts, unanswered questions, or answers during play. You cannot call `apply_answer`. | DB1 | BE1 | DB | Proves "answers never leak" to judges. |
| `supabase/tests/002_game_functions.test.sql` | pgTAP: `apply_answer` rejects a stale index, lives reach 0 → `died`, a finished attempt updates the board only when it beats the best, the author is excluded, official-only totals. | DB2 | BE1 | DB | |
| `tests/setup.ts` | Vitest setup: imports `@testing-library/jest-dom/vitest` and cleans up after each test. | OPS | FE1 | OPS, FE | |
| `tests/unit/scoring.test.ts` | Points per difficulty, multipliers, speed bonus limits, 0 points when wrong or timed out. | BE1 | — | BE | |
| `tests/unit/lives.test.ts` | Hard mode loses a heart on a wrong answer, reaching 0 ends the attempt, Normal never loses hearts. | BE1 | — | BE | |
| `tests/unit/timer.test.ts` | Grace window, question vs quiz vs mode default limits, "timer required" rule. | BE1 | — | BE | |
| `tests/unit/modes-registry.test.ts` | Every mode has a unique id and valid rules. `getMode` rejects unknown ids. | BE1 | — | BE | |
| `tests/unit/game-id.test.ts` | Pattern accepts `EMBER-4F2A` and rejects bad formats. `normalizeGameId` trims and uppercases. | BE1 | DB2 | BE | |
| `tests/unit/skin.test.ts` | The same seed gives the same grid, different seeds differ, the grid is always 8×8 with valid colours. | BE1 | FE1 | BE | |
| `tests/unit/leaderboard-merge.test.ts` | Applying the same event twice keeps one row, ordering and tie-break, top-N cut. | FE1 | BE2 | FE | Proves "no duplicates on reconnect". |
| `tests/unit/content-files.test.ts` | Every `content/quizzes/*.json` file passes the schema, and slugs are unique across files. | DB2 | — | DB | |
| `tests/components/HeartBar.test.tsx` | Renders the right number of full and empty hearts, and renders nothing when lives are unlimited. | FE1 | — | FE | |
| `tests/components/QuizCard.test.tsx` | Shows the title, difficulty badge and "Official" badge, and links to the quiz. | FE2 | — | FE | |
| `.dockerignore` | Keeps `node_modules`, `.next`, `.git`, `.env*`, `supabase/.temp`, `docs`, `tests` and `coverage` out of the build context. | OPS | — | OPS | Stops secrets reaching the image. Keeps the context small. |
| `.editorconfig` | 2 spaces, LF line endings, UTF-8, final newline. | OPS | — | OPS | |
| `.env.example` | Every variable with a placeholder and a comment (see 06-contracts §6.5). | OPS | BE1 | OPS, BE | Copy it to `.env.local`. **Never commit a real `.env*` file.** |
| `.gitattributes` | `* text=auto eol=lf`, plus `*.sh text eol=lf`. | OPS | — | OPS | Windows CRLF line endings break shell scripts on EC2 and in Docker. |
| `.gitignore` | The Next.js defaults + `.env*` with `!.env.example`, `coverage/`, `.vercel`, `*.pem`. | OPS | — | OPS | |
| `.nvmrc` | `24` | OPS | — | OPS | Node 24 LTS for everyone. |
| `.prettierignore` | Ignores `.next`, `coverage`, `package-lock.json`, `src/types/database.types.ts`, `supabase/migrations`. | OPS | — | OPS | |
| `.prettierrc.json` | Prettier settings (with `prettier-plugin-tailwindcss` to sort classes). | OPS | FE1 | OPS, FE | |
| `CHANGELOG.md` | Explains that release notes are generated per tag on GitHub Releases, plus a short summary per milestone (v0.1, v0.5, v1.0). | OPS | LEAD | OPS | Created from Conventional Commits by the deploy job. |
| `CONTRIBUTING.md` | Fork → branch → PR flow, branch and commit naming, PR title rule, What/Why/How-tested description, 1 approval + code owner, author checklist, review comment etiquette, how to run things locally. | LEAD | OPS | Process | A required deliverable. |
| `Dockerfile` | 3 stages (`deps` → `builder` → `runner`) on `node:24-slim`. `ARG` for `NEXT_PUBLIC_*`, `APP_VERSION`, `GIT_COMMIT_SHA`. Standalone output, `USER node`, `EXPOSE 3000`, `HEALTHCHECK` via `node -e fetch`. | OPS | BE1 | OPS, BE | `ENV HUSKY=0` in the deps stage stops git hooks installing inside Docker. |
| `README.md` | (exists) To add: Mermaid architecture diagram, setup steps, env var table, decisions log (link to 01), AWS justification, demo script link, badges. | LEAD | All | All | A required deliverable. |
| `commitlint.config.mjs` | `export default { extends: ['@commitlint/config-conventional'] }` + an allowed scope list (`auth`, `play`, `leaderboard`, `builder`, `db`, `ci`, `infra`, `ui`, `content`, …). | OPS | LEAD | OPS | |
| `docker-compose.yml` | Runs the production image locally on port 3000 with `env_file: .env.local`, pointed at the **cloud** Supabase project. | OPS | — | OPS | Day-to-day development uses `npm run dev` + `supabase start` instead (see D23). |
| `eslint.config.mjs` | Flat config: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`, plus a rule banning imports of `lib/supabase/admin` from client code. | OPS | BE1 | OPS, BE | Runs with `npm run lint` → `eslint .`. |
| `next.config.ts` | `output: "standalone"`, the Tailwind Turbopack loader rule (from create-next-app), `poweredByHeader: false`, basic security headers. | OPS | BE1, FE1 | OPS, BE | |
| `package-lock.json` | Exact dependency versions. Committed, and used by `npm ci`. | OPS | All | OPS | On a merge conflict, run `npm install` again. Never hand-edit it. |
| `package.json` | Dependencies and scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `format`, `db:start`, `db:reset`, `db:types`, `db:test`, `content:check`, `content:seed`, `prepare`. | OPS | All | All | Add dependencies in separate small PRs to avoid lock-file conflicts. |
| `tsconfig.json` | `strict: true`, path alias `@/*` → `./src/*`, Next.js plugin. | OPS | BE1 | OPS | |
| `vitest.config.mts` | `@vitejs/plugin-react` + `vite-tsconfig-paths`, `environment: "jsdom"`, `setupFiles: ["tests/setup.ts"]`, includes `tests/**/*.test.{ts,tsx}`. | OPS | BE1 | OPS | |
