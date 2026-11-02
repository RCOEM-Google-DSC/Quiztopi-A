# 8. Work plan

## 8.1 Who is who (fill in at the first team meeting)

| Member | Tag |
|---|---|
| Chaitanya Shah | **LEAD +** `____` |
| Yash Kruplani | `____` |
| Khushi Jaiswal | `____` |
| Toshita Nawaghare | `____` |
| Shifa Akbari | `____` |
| Atharva Thakre | `____` |
| Savya Agrawal | `____` |

Tags: FE1, FE2, BE1, BE2, DB1, DB2, OPS. Each is used exactly once. The Lead's tag work comes on top of the LEAD rows below.

## 8.2 Changes to the suggested split (and why)

| Change | Why |
|---|---|
| **Leaderboard UI + live hook moved from FE2 to FE1** | FE2 already had the four heaviest screens (catalogue, play, results, builder). FE1's design-system work front-loads into Week 1, so FE1 has room in Weeks 2–3. |
| **Profile backend (queries + update action) given to BE2** | BE1 carries the game engine, the hardest backend piece. BE2's queries work fits profile reads naturally. |
| **Builder RPC (`save_quiz`) given to DB1** | DB2 owns the identity functions, game functions, Realtime and the content pipeline. Moving one function evens out the database work. |
| **Every member owns one content file** (`content/quizzes/*.json`) | Gives every person visible, low-risk `feat(content)` PRs (judging criterion 7) and builds the large library quickly. |
| **Tests ship with the code they test** | No "testing week" at the end. The CI test step is real from Week 1. |

## 8.3 Rules for every PR

- Branch from the latest `main` of the org repo (in your fork), and **rebase on `main` every morning**.
- One PR = one concern, ideally **under 400 changed lines**. Sizes: **S** < 150 lines, **M** 150–400, **L** 400–800 (split anything bigger).
- The PR title is a Conventional Commit (`feat(play): add attempt engine`), and it becomes the squash-merge commit.
- Open a **draft PR on day one** of a task so others can see what's coming and reuse your types.
- Merging needs green checks + 1 approval + code-owner approval. See `CONTRIBUTING.md`.

## 8.4 Branch-by-branch plan

"Depends on" means *must be merged first*. Rows with no dependency between them can run in parallel.
⭐ marks the PRs that unblock the most people. Merge them as soon as they're ready.

### Week 1: Foundations

| ID | Owner | Branch | Sample commit / PR title | Size | Depends on |
|---|---|---|---|---|---|
| P1 ⭐ | OPS | `chore/scaffold-nextjs` | `chore: scaffold next.js 16 app with typescript and tailwind` | M | none (**merge first**) |
| P2 | LEAD | `docs/contributing-and-templates` | `docs: add contributing guide, pr template and issue templates` | S | none |
| P3 | OPS | `chore/tooling-lint-format-test` | `chore(tooling): add prettier, vitest, husky and commitlint` | M | P1 |
| P4 ⭐ | OPS | `ci/pr-checks` | `ci: add pr checks for lint, typecheck, test, build and secrets` | M | P3 |
| P5 | LEAD | `chore/codeowners` | `chore: add codeowners for domain reviews` | S | P1. Then the LEAD turns on branch protection/rulesets once P4 is green. |
| P6 ⭐ | DB1 | `feature/db-core-schema` | `feat(db): add core, quiz and attempt tables with grants` | L | none (touches only `supabase/`) |
| P7 | DB1 | `feature/db-rls-policies` | `feat(db): enable rls and add access policies` | M | P6 |
| P8 | DB2 | `feature/db-identity-triggers` | `feat(db): create profile and game id on sign-up` | M | P6 |
| P9 ⭐ | BE1 | `feature/shared-contracts` | `feat: add shared domain types, game config and mode registry` | M | P1 |
| P10 | BE1 | `feature/supabase-clients-and-proxy` | `feat(auth): add supabase clients and session proxy` | M | P9 |
| P11 ⭐ | FE1 | `feature/design-system` | `feat(ui): add pixel design tokens, fonts and base components` | L | P1 |
| P12 | FE1 | `feature/app-shell` | `feat(ui): add hotbar navigation and game layout shell` | M | P11, P10 |
| P13 | BE2 | `feature/health-endpoint` | `feat(api): add health endpoint with version and instance id` | S | P1 |
| P14 | OPS | `chore/docker-setup` | `chore(docker): add multi-stage dockerfile and compose file` | M | P13 |
| P15 | OPS | `docs/aws-infra-plan` | `docs(infra): document network, security groups, iam and alb` | M | none |
| P16 | DB2 | `feature/content-pipeline` | `feat(content): add quiz file schema, check and seed scripts` | M | P1, P6 |
| P17 | FE2 | `feature/quiz-catalogue-ui` | `feat(quizzes): add quiz card, grid and filters` | M | P11 (mock data from P9 types) |
| P18 | BE1 | `feature/auth-actions` | `feat(auth): add sign up, sign in and sign out actions` | M | P10, P8 |
| P19 | FE1 | `feature/auth-pages` | `feat(auth): add login and signup pages` | M | P11 (wire to P18 when merged) |
| P20 | DB1 | `chore/db-types-generation` | `chore(db): generate database types and add db scripts` | S | P6 |

### Week 2: Core flow and live leaderboard

| ID | Owner | Branch | Sample commit / PR title | Size | Depends on |
|---|---|---|---|---|---|
| P21 ⭐ | BE1 | `feature/game-rules` | `feat(game): add scoring, lives and timer rules with tests` | M | P9 |
| P22 ⭐ | DB2 | `feature/db-game-functions` | `feat(db): add attempt, grading and apply-answer functions` | L | P7, P8 |
| P23 ⭐ | BE1 | `feature/attempt-engine` | `feat(play): add attempt engine and play actions` | L | P21, P22 |
| P24 | FE2 | `feature/play-screen` | `feat(play): add play screen with timer, hearts and feedback` | L | P11 (mock `PlayState`), wire after P23 |
| P25 | BE2 | `feature/quiz-queries` | `feat(quizzes): add quiz listing and detail queries` | M | P7, P9 |
| P26 | FE2 | `feature/quiz-detail-page` | `feat(quizzes): add quiz detail page with mode picker` | M | P25, P21 |
| P27 | BE2 | `feature/results-queries` | `feat(results): add attempt result and history queries` | M | P22 |
| P28 | FE2 | `feature/results-summary` | `feat(results): add result summary and answer review` | M | P27 |
| P29 | DB2 | `feature/db-realtime-leaderboards` | `feat(db): publish leaderboard tables to realtime` | S | P22 |
| P30 | BE2 | `feature/leaderboard-queries` | `feat(leaderboard): add global and per-quiz leaderboard queries` | S | P7 |
| P31 ⭐ | FE1 | `feature/live-leaderboard` | `feat(leaderboard): add live leaderboard with realtime updates` | L | P29, P30 |
| P32 | FE1 | `feature/landing-page` | `feat(ui): add landing page with featured quizzes and top players` | M | P11, P25, P30 |
| P33 | DB1 | `test/db-rls-pgtap` | `test(db): add pgtap tests for rls and answer secrecy` | M | P7 |
| P34 | BE1 | `feature/identity-skins` | `feat(identity): add game id helpers and procedural skins` | M | P9 |
| P35 | BE2 | `feature/profile-backend` | `feat(profile): add profile queries and update action` | S | P7 |
| P36 | FE1 | `feature/profile-page` | `feat(profile): add profile page with stats, history and skins` | M | P34, P35 |
| P37 | OPS | `ci/build-and-push-images` | `ci: build and push docker images with semver tags` | M | P4, P14 |
| P38 | OPS | `chore/aws-provisioning` | `chore(infra): add ec2 user data, iam policies and deploy script` | M | P15 |
| P39 | DB2 | `test/db-game-functions` | `test(db): add pgtap tests for grading and leaderboard trigger` | M | P22 |

### Week 3: Extras, polish, deployment, demo

| ID | Owner | Branch | Sample commit / PR title | Size | Depends on |
|---|---|---|---|---|---|
| P40 | DB1 | `feature/db-save-quiz-rpc` | `feat(db): add save_quiz function for the builder` | M | P7 |
| P41 | BE2 | `feature/quiz-builder-actions` | `feat(builder): add create, save, publish and delete actions` | M | P40 |
| P42 | FE2 | `feature/quiz-builder-ui` | `feat(builder): add quiz and question editors` | L | P41 (start the UI on mock data earlier) |
| P43 | BE2 | `feature/admin-moderation` | `feat(admin): add admin guard, stats and moderation actions` | M | P7 |
| P44 | FE1 | `feature/admin-ui` | `feat(admin): add admin overview and quiz moderation table` | M | P43 |
| P45 ⭐ | OPS | `ci/rolling-deploy-ec2` | `ci: deploy to ec2 through ssm with rolling health checks` | L | P37, P38 |
| P46 | OPS | `ci/rollback-workflow` | `ci: add manual rollback workflow` | S | P45 |
| P47 | FE2 | `feature/you-died-screen` | `feat(play): add you died screen and answer animations` | M | P24 |
| P48 | FE1 | `fix/responsive-and-a11y` | `fix(ui): improve mobile layout, focus states and reduced motion` | M | most UI merged |
| P49 | BE1 | `feature/google-oauth` | `feat(auth): add google sign-in` | S | P18 (optional extra) |
| P50 | DB1 | `docs/supabase-cloud-setup` | `docs(db): document cloud project, auth urls and email template` | S | P7 (adds a section to README) |
| P51 | LEAD | `docs/readme-architecture` | `docs: add architecture diagram, setup steps and env table` | M | P37 |
| P52 | LEAD | `docs/demo-script` | `docs: add judge demo script` | S | P45 |

### Content PRs (any week after P16, one file per member, several small PRs each)

| Owner | Branch (first PR) | Sample commit |
|---|---|---|
| FE1 | `feature/content-mobs` | `feat(content): add mob basics quizzes` |
| FE2 | `feature/content-biomes` | `feat(content): add biome quizzes` |
| BE1 | `feature/content-redstone` | `feat(content): add redstone quizzes` |
| BE2 | `feature/content-crafting` | `feat(content): add crafting and smelting quizzes` |
| DB1 | `feature/content-enchanting-brewing` | `feat(content): add enchanting and brewing quizzes` |
| DB2 | `feature/content-nether-end` | `feat(content): add nether and end quizzes` |
| OPS | `feature/content-history-updates` | `feat(content): add game history quizzes` |
| LEAD | `feature/content-speedrun-trivia` | `feat(content): add speedrun trivia quizzes` |

### Release day (not a PR)
After P45 is green, OPS runs `deploy.yml` with `workflow_dispatch` and the input `version = 1.0.0` to tag the judged
release (the workflow passes it to `github-tag-action` as `custom_tag`). Before that, versions stay `0.x`:
`feat` → minor, `fix` → patch.

## 8.5 PR count per member (excluding reviews)

| Tag | Feature/infra PRs | + content PRs | Main risk to watch |
|---|---|---|---|
| FE1 | 8 (P11, P12, P19, P31, P32, P36, P44, P48) | 1+ | Live leaderboard (P31): start with the pure `merge.ts` + its test. |
| FE2 | 6 (P17, P24, P26, P28, P42, P47) | 1+ | Builder UI (P42) is big: build `QuestionEditor` first. |
| BE1 | 7 (P9, P10, P18, P21, P23, P34, P49) | 1+ | Engine (P23) depends on P22: agree the function signatures in Week 1. |
| BE2 | 7 (P13, P25, P27, P30, P35, P41, P43) | 1+ | Map snake_case to camelCase only in `queries.ts`. |
| DB1 | 6 (P6, P7, P20, P33, P40, P50) | 1+ | RLS mistakes: the pgTAP tests in P33 catch them. |
| DB2 | 5 (P8, P16, P22, P29, P39). P22 is the largest database PR. | 1+ | A failing sign-up trigger blocks every sign-up: test sign-up right after P8. |
| OPS | 9 (P1, P3, P4, P14, P15, P37, P38, P45, P46) | 1+ | Start AWS in Week 2, not Week 3. |
| LEAD | 4 (P2, P5, P51, P52) **+ the Lead's own tag** | 1+ | Reviews: aim to review within 24 h. |

## 8.6 Critical paths (protect these)

```mermaid
flowchart LR
  P1[P1 scaffold] --> P9[P9 contracts] --> P21[P21 game rules] --> P23[P23 engine] --> P24[P24 play screen]
  P6[P6 schema] --> P7[P7 RLS] --> P22[P22 game functions] --> P23
  P6 --> P8[P8 sign-up trigger] --> P22
  P22 --> P29[P29 realtime] --> P31[P31 live leaderboard]
  P7 --> P30[P30 board queries] --> P31
  P13[P13 health] --> P14[P14 docker] --> P37[P37 images] --> P45[P45 EC2 deploy]
  P15[P15 AWS plan] --> P38[P38 provisioning] --> P45
```

**End of Week 1 target:** you can sign up, see your Game ID in the header, and browse the catalogue. CI blocks bad PRs.
**End of Week 2 target:** a full Normal and Hard play-through with live boards in two browsers. Images are pushed on merge.
**End of Week 3 target:** the builder, admin, polish and auto-deploy to 2 EC2 instances behind the ALB, with rollback rehearsed twice.
