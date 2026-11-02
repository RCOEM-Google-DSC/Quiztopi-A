# Demo script (about 10 minutes)

**Set-up before judging:** the production site is deployed and healthy, three browsers are logged in as three
different players (A = laptop, B = phone, C = projector on `/leaderboard`), and one admin account exists. Rehearse
twice.

| Time | Who | Show | Say |
|---|---|---|---|
| 0:00 | Lead | Landing page → sign up a new player | "Every player gets a permanent Game ID and a generated pixel skin, created by a database trigger at sign-up." |
| 1:00 | FE | Catalogue: filters, search, Library/Community tabs, phone view (hotbar at the bottom) | "Filters live in the URL, and every screen has loading, empty and error states." |
| 2:00 | BE | Play a quiz in **Normal** mode on B. Open DevTools → Network on the answer request | "The browser only ever gets the current question. No answer is in the payload. Scoring runs on the server." |
| 3:00 | FE | **Live leaderboard:** B finishes, and A's quiz board and C's global board update without a refresh (the row flashes) | "Supabase Realtime pushes the change. Rows are merged by player id, and we resync on every reconnect, so there are no duplicates." |
| 4:00 | FE | Turn Wi-Fi off on C: badge shows *Reconnecting*. Turn it back on: the board resyncs | "The badge always tells you whether the board is live." |
| 4:30 | BE | **Hard mode** on A: answer wrong 3 times → *You Died* → Results with correct answers revealed | "Hearts live in the database, and the answers are only revealed after the attempt ends, enforced by RLS." |
| 5:30 | DB | `npm run db:test` output (pgTAP): players can't read answer keys or call game functions | "RLS is the last line of defence, and these tests prove it." |
| 6:00 | FE | Quiz Builder: create a quiz, add questions, publish → it appears in Community. Admin unpublishes it | "Publishing is checked by the server action AND a database trigger." |
| 7:00 | OPS | GitHub: a PR with green checks, a blocked PR, the ruleset, `git log --oneline` | "Conventional Commits decide the version: fix = patch, feat = minor." |
| 8:00 | OPS | Actions run of `deploy.yml`: tag → images on GHCR and Docker Hub → rolling deploy → smoke test | "Instances update one at a time, so there is no downtime." |
| 8:45 | OPS | `for i in $(seq 10); do curl -s http://<alb>/api/health; echo; done` → two different `instanceId`s | "The ALB balances round robin across two instances in two AZs." |
| 9:15 | OPS | Stop the container on one instance → target goes *unhealthy* in about 20 s → site still works → start it again | "Health checks every 10 s, 2 failures to remove an instance. Security groups: only the ALB is public, no SSH." |
| 9:45 | OPS | Run `rollback.yml` with the previous tag (or show a previous run) | "Rollback redeploys any earlier image. Migrations are additive, so it is safe." |

**Backup plan:** if the venue Wi-Fi fails, run the app locally (`npm run dev` + local Supabase) and show the
recorded Actions runs and AWS console screenshots.
