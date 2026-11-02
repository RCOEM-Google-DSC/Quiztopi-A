# 3. Complete file and folder tree

This is the **single source of truth** for where code lives. Every file below is described in
[04-file-table.md](04-file-table.md). If you add a file that is not here, add it to both documents in
the same PR.

Folders marked `(exists)` are already in the repo. Generated or git-ignored files (`node_modules/`, `.next/`,
`next-env.d.ts`, `.env.local`, `coverage/`) are not listed.

There is **no `postcss.config.mjs`**: `create-next-app@16` with the default Turbopack bundler wires Tailwind v4
through the `@tailwindcss/turbopack` loader inside `next.config.ts` instead.

```text
Quiztopi-A/
├── .github/
│   ├── workflows/
│   │   ├── pr-checks.yml
│   │   ├── pr-title.yml
│   │   ├── deploy.yml
│   │   └── rollback.yml
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── pull_request_template.md
│   ├── CODEOWNERS
│   └── dependabot.yml
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── content/
│   ├── README.md
│   └── quizzes/
│       ├── mobs.json
│       ├── biomes.json
│       ├── redstone.json
│       ├── crafting.json
│       ├── enchanting-brewing.json
│       ├── nether-end.json
│       ├── history-updates.json
│       └── speedrun-trivia.json
├── docs/
│   ├── blueprint/                      (this plan)
│   │   ├── README.md
│   │   ├── 01-decisions.md
│   │   ├── 02-database.md
│   │   ├── 03-file-tree.md
│   │   ├── 04-file-table.md
│   │   ├── 05-cross-domain.md
│   │   ├── 06-contracts.md
│   │   ├── 07-extension-points.md
│   │   ├── 08-work-plan.md
│   │   ├── 09-judging-map.md
│   │   └── 10-risks.md
│   └── demo-script.md
├── infra/
│   ├── README.md
│   ├── aws/
│   │   ├── 01-network.md
│   │   ├── 02-security-groups.md
│   │   ├── 03-iam.md
│   │   ├── 04-ec2.md
│   │   ├── 05-alb.md
│   │   └── 06-teardown.md
│   ├── iam/
│   │   ├── github-oidc-trust-policy.json
│   │   ├── github-deploy-policy.json
│   │   └── ec2-instance-policy.json
│   └── scripts/
│       ├── ec2-user-data.sh
│       ├── deploy-on-instance.sh
│       ├── rolling-deploy.sh
│       └── smoke-test-alb.sh
├── public/
│   └── textures/
│       ├── dirt.svg
│       ├── grass-top.svg
│       ├── stone.svg
│       ├── planks.svg
│       └── obsidian.svg
├── scripts/
│   ├── seed-content.ts
│   └── check-content.ts
├── src/
│   ├── proxy.ts
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── signup/
│   │   │       └── page.tsx
│   │   ├── auth/
│   │   │   ├── callback/
│   │   │   │   └── route.ts
│   │   │   └── confirm/
│   │   │       └── route.ts
│   │   ├── (game)/
│   │   │   ├── layout.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── error.tsx
│   │   │   ├── quizzes/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [quizId]/
│   │   │   │       └── page.tsx
│   │   │   ├── play/
│   │   │   │   └── [attemptId]/
│   │   │   │       └── page.tsx
│   │   │   ├── results/
│   │   │   │   └── [attemptId]/
│   │   │   │       └── page.tsx
│   │   │   ├── leaderboard/
│   │   │   │   └── page.tsx
│   │   │   ├── profile/
│   │   │   │   └── page.tsx
│   │   │   ├── players/
│   │   │   │   └── [gameId]/
│   │   │   │       └── page.tsx
│   │   │   ├── builder/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [quizId]/
│   │   │   │       └── page.tsx
│   │   │   └── admin/
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       └── quizzes/
│   │   │           └── page.tsx
│   │   └── api/
│   │       └── health/
│   │           └── route.ts
│   ├── components/
│   │   ├── ui/
│   │   │   ├── PixelButton.tsx
│   │   │   ├── PixelPanel.tsx
│   │   │   ├── PixelInput.tsx
│   │   │   ├── PixelSelect.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── HeartBar.tsx
│   │   │   ├── XpBar.tsx
│   │   │   ├── BlockSpinner.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   └── FormMessage.tsx
│   │   ├── layout/
│   │   │   ├── Hotbar.tsx
│   │   │   ├── SiteHeader.tsx
│   │   │   ├── UserMenu.tsx
│   │   │   └── SiteFooter.tsx
│   │   └── skin/
│   │       └── SkinAvatar.tsx
│   ├── features/
│   │   ├── auth/
│   │   │   ├── actions.ts
│   │   │   ├── schemas.ts
│   │   │   └── components/
│   │   │       ├── LoginForm.tsx
│   │   │       ├── SignupForm.tsx
│   │   │       └── GoogleButton.tsx
│   │   ├── quizzes/
│   │   │   ├── queries.ts
│   │   │   └── components/
│   │   │       ├── QuizCard.tsx
│   │   │       ├── QuizGrid.tsx
│   │   │       ├── QuizFilters.tsx
│   │   │       └── ModePicker.tsx
│   │   ├── play/
│   │   │   ├── actions.ts
│   │   │   ├── queries.ts
│   │   │   └── components/
│   │   │       ├── PlayScreen.tsx
│   │   │       ├── QuestionCard.tsx
│   │   │       ├── QuestionTimer.tsx
│   │   │       ├── AnswerFeedback.tsx
│   │   │       └── YouDiedScreen.tsx
│   │   ├── results/
│   │   │   ├── queries.ts
│   │   │   └── components/
│   │   │       ├── ResultSummary.tsx
│   │   │       └── AnswerReviewList.tsx
│   │   ├── leaderboard/
│   │   │   ├── queries.ts
│   │   │   ├── merge.ts
│   │   │   ├── useLiveLeaderboard.ts
│   │   │   └── components/
│   │   │       ├── LiveLeaderboard.tsx
│   │   │       ├── LeaderboardTable.tsx
│   │   │       └── ConnectionBadge.tsx
│   │   ├── profile/
│   │   │   ├── actions.ts
│   │   │   ├── queries.ts
│   │   │   ├── schemas.ts
│   │   │   └── components/
│   │   │       ├── ProfileCard.tsx
│   │   │       ├── StatsGrid.tsx
│   │   │       ├── AttemptHistory.tsx
│   │   │       └── SkinPicker.tsx
│   │   ├── builder/
│   │   │   ├── actions.ts
│   │   │   ├── queries.ts
│   │   │   ├── schemas.ts
│   │   │   └── components/
│   │   │       ├── MyQuizList.tsx
│   │   │       ├── QuizEditor.tsx
│   │   │       ├── QuestionEditor.tsx
│   │   │       └── PublishToggle.tsx
│   │   └── admin/
│   │       ├── actions.ts
│   │       ├── queries.ts
│   │       └── components/
│   │           ├── AdminStats.tsx
│   │           └── AdminQuizTable.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   ├── proxy.ts
│   │   │   └── admin.ts
│   │   ├── auth/
│   │   │   └── guards.ts
│   │   ├── game/
│   │   │   ├── types.ts
│   │   │   ├── scoring.ts
│   │   │   ├── lives.ts
│   │   │   ├── timer.ts
│   │   │   ├── engine.ts
│   │   │   ├── modes/
│   │   │   │   ├── index.ts
│   │   │   │   ├── normal.ts
│   │   │   │   └── hard.ts
│   │   │   └── boosters/
│   │   │       ├── index.ts
│   │   │       └── README.md
│   │   ├── identity/
│   │   │   ├── game-id.ts
│   │   │   └── skin.ts
│   │   ├── content/
│   │   │   └── quiz-file-schema.ts
│   │   ├── realtime/
│   │   │   └── channels.ts
│   │   ├── env.ts
│   │   ├── action-result.ts
│   │   ├── fonts.ts
│   │   └── utils.ts
│   ├── config/
│   │   ├── game.ts
│   │   ├── routes.ts
│   │   └── site.ts
│   └── types/
│       ├── database.types.ts
│       └── domain.ts
├── supabase/                           (exists)
│   ├── .gitignore                      (exists)
│   ├── config.toml                     (exists)
│   ├── seed.sql
│   ├── migrations/                     (exists, has .gitkeep)
│   │   ├── 20261103000100_core_tables.sql
│   │   ├── 20261103000200_quiz_tables.sql
│   │   ├── 20261103000300_attempt_tables.sql
│   │   ├── 20261103000400_rls_policies.sql
│   │   ├── 20261103000500_identity_triggers.sql
│   │   ├── 20261103000600_game_functions.sql
│   │   ├── 20261103000700_builder_rpc.sql
│   │   └── 20261103000800_realtime.sql
│   └── tests/
│       ├── 001_rls_answer_key.test.sql
│       └── 002_game_functions.test.sql
├── tests/
│   ├── setup.ts
│   ├── unit/
│   │   ├── scoring.test.ts
│   │   ├── lives.test.ts
│   │   ├── timer.test.ts
│   │   ├── modes-registry.test.ts
│   │   ├── game-id.test.ts
│   │   ├── skin.test.ts
│   │   ├── leaderboard-merge.test.ts
│   │   └── content-files.test.ts
│   └── components/
│       ├── HeartBar.test.tsx
│       └── QuizCard.test.tsx
├── .dockerignore
├── .editorconfig
├── .env.example
├── .gitattributes
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc.json
├── CHANGELOG.md
├── CONTRIBUTING.md
├── Dockerfile
├── README.md                           (exists)
├── commitlint.config.mjs
├── docker-compose.yml
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── tsconfig.json
└── vitest.config.mts
```

## Folder rules (read these before you add a file)

| Folder | Rule |
|---|---|
| `src/app/` | Routing only. Pages are thin: they call a query from `src/features/*/queries.ts` and render feature components. No SQL or business logic here. |
| `src/features/<name>/` | Everything that belongs to one feature: its server actions (`actions.ts`), its server-side reads (`queries.ts`), its Zod schemas (`schemas.ts`) and its components. **A new feature means a new folder.** |
| `src/components/` | Shared UI used by two or more features (design system, layout, skin avatar). |
| `src/lib/` | Framework plumbing and pure logic: Supabase clients, auth guards, the game engine, identity helpers. |
| `src/config/` | Tunable numbers and constants. No logic. |
| `src/types/` | `database.types.ts` is **generated, never hand-edited**. `domain.ts` holds the shared contracts. |
| `supabase/migrations/` | Append-only. **Never edit a migration after it is merged**; add a new one with `supabase migration new <name>`. The timestamps above are examples; the CLI creates the real ones. |
| `content/quizzes/` | One JSON file per category. Validated in CI by `scripts/check-content.ts`. |
| `tests/` | Vitest tests. Database tests (pgTAP) live in `supabase/tests/`. |

### Why `src/proxy.ts` and not `middleware.ts`?
Starting with Next.js 16, the file that used to be called `middleware.ts` is called **`proxy.ts`** (the
exported function is `proxy`). It does the same job: it runs before every matched request. Because we use
the `src/` folder, it lives at `src/proxy.ts`, next to `src/app/`.
