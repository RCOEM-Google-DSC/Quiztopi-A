# 10. Risks and shortcuts

## 10.1 The five most likely failures

| # | Risk | What goes wrong | How the structure prevents it |
|---|---|---|---|
| R1 | **Realtime duplicates or missed updates** | After a reconnect, the same row appears twice, or an update made while offline never shows. In dev, React Strict Mode mounts components twice and opens two subscriptions. | Rows are kept **by `userId`** and merged with the pure `upsertRow()` (unit-tested), so a repeated event replaces the row instead of adding one. On **every `SUBSCRIBED`** (first connect *and* each reconnect) the hook reloads the snapshot, which fills any gap. While disconnected it polls every 15 s. Cleanup calls `supabase.removeChannel()`, so Strict Mode's second mount leaves no leaked channel. Only INSERT/UPDATE are used (DELETE events skip RLS and filters). |
| R2 | **Public env vars frozen at build time** | The image was built with `localhost` or an old ALB URL, so login redirects go to the wrong place, or `undefined` reaches the browser. | `NEXT_PUBLIC_*` come from GitHub **variables** passed as `--build-arg` in `deploy.yml`. `lib/env.ts` fails the build if one is missing. Rule: **if the ALB DNS name or Supabase project changes, update the variable and rebuild.** The Supabase dashboard's Site URL and redirect URLs must list the same ALB URL. The secret key is never a build arg. It is injected when the container starts. |
| R3 | **RLS mistakes leak answers or data** | A policy like `using (true)` on the wrong table, a forgotten `enable row level security`, or someone "fixing" an empty result by switching to the admin client. | The answer key is in **its own table** with no player policy. Players can't even list questions (served one at a time). Grants are explicit, and `auto_expose_new_tables = false` locally means a table without a grant is invisible, so mistakes show up at once. pgTAP tests (`001_rls_answer_key.test.sql`) run in CI. An ESLint rule allows `lib/supabase/admin` in only three places. Run **Supabase Dashboard → Advisors (Security)** before judging. |
| R4 | **ALB health checks fail** | Targets stay *unhealthy* and the site shows 502/503. | `/api/health` is **excluded from the proxy matcher**. Otherwise the proxy would answer 307 → `/login`, and only 200 counts as healthy. It's shallow (no database call) and forced dynamic. The container listens on `HOSTNAME=0.0.0.0`, port 3000, run with `-p 3000:3000 --restart unless-stopped`. `app-sg` allows 3000 from `alb-sg`. The deploy script waits for a local `/api/health` 200 before registering the instance back, and `smoke-test-alb.sh` fails the workflow if both instances aren't seen. If everything is unhealthy, the ALB "fails open" and still sends traffic, which hides problems, so always read the target health page. |
| R5 | **Merge conflicts across 7 people** | Two people edit the same big file, `package-lock.json` breaks, or migrations collide. | Feature folders (a feature touches its own folder). **One primary owner per file.** Contracts merge first (P9). PRs stay under 400 lines with a daily rebase. Dependencies get small separate PRs, and a lock-file conflict is fixed by re-running `npm install`, never by hand-editing. Migrations are **append-only** with CLI timestamps. `database.types.ts` is regenerated, never merged by hand. Content is one JSON file per member. |

## 10.2 Other risks worth a line

| Risk | Prevention |
|---|---|
| Windows line endings (CRLF) break `.sh` scripts on EC2 and in Docker | `.gitattributes` forces LF. Check with `file infra/scripts/*.sh`. |
| Different Node versions (one laptop already runs Node 25, which Vitest 5 doesn't support) | `.nvmrc` = 24, `"engines": { "node": ">=24 <25" }` in `package.json`, CI uses `node-version-file: .nvmrc`. |
| Repo is private on GitHub Free, so branch protection/rulesets are unavailable | Make the repo public, or get GitHub Team/Education for the org (question Q1). |
| Supabase's built-in email sender is for testing only (strict rate limits; Supabase documents that it only delivers to your project team's addresses) | For the judged project, either set up custom SMTP (any free transactional email provider) or turn off "Confirm email". This updates assumption A6. |
| Supabase CLI 3.0.0 was released on 2 Nov 2026, so early bugs are possible | Pin one exact version in `devDependencies`. CI uses `npx supabase` from the lock file. Fall back to the maintained 2.x line if needed. |
| Code placed between `createServerClient` and `getClaims()` in the proxy causes random logouts | `lib/supabase/proxy.ts` copies the official example and keeps a comment warning about it. Only BE1 edits it. |
| Inactive free Supabase project gets paused | Open the dashboard the day before judging, and run the smoke test that morning. |
| AWS bill (ALB and public IPv4 addresses are charged per hour) | Budget alarm on day 1 and `infra/aws/06-teardown.md` right after judging. Use t3.micro only. |
| A rollback runs old code against a newer database | Migrations stay **additive** (add, don't drop or rename) for the whole project. Rollback only swaps the image. |
| Timer cheating or clock drift between the two EC2 instances | All time maths uses the **database clock** (`now()` in `serve_current_question` / `get_grading_context`), and the browser timer is display only. |
| Hard mode double-submit (two tabs or a fast double-click) | `apply_answer` locks the row and checks `expected_index`. The `(attempt_id, question_id)` PK makes a second insert impossible, so the second submit gets `CONFLICT`. |
| A sign-up trigger bug blocks every new account | The trigger never fails on bad input (it falls back to the Game ID as the name). Sign-up is tested right after P8 and covered by pgTAP. |

## 10.3 Shortcuts we're taking on purpose (and can say so)

- **HTTP on the ALB DNS name** unless we get a domain (ACM won't issue certificates for `*.amazonaws.com` names).
- **Public subnets with public IPs** for the 2 instances instead of private subnets + NAT (NAT costs money). The instances stay closed because `app-sg` accepts traffic only from the ALB.
- **Postgres Changes instead of Broadcast**: simpler and fine far below Supabase's ~3,000-subscriber guidance.
  The hook isolates the transport if we ever switch.
- **No staging environment**: local + production only. PR checks plus the database tests stand in for staging.
