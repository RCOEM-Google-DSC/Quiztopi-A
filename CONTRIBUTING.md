# Contributing to Quiztopia (Team A)

These are the team's PR rules. Every member contributes **through their own fork and pull requests**.
Nobody pushes directly to `main`.

## 1. Workflow

1. **Fork** `RCOEM-Google-DSC/Quiztopi-A` to your GitHub account, then clone your fork.
2. Add the org repo as `upstream` once:
   `git remote add upstream https://github.com/RCOEM-Google-DSC/Quiztopi-A.git`
3. For every task, start from the latest `main`:
   ```bash
   git fetch upstream
   git switch -c feature/live-leaderboard upstream/main
   ```
4. Commit using **Conventional Commits** (enforced by a git hook).
5. Push to **your fork** and open a PR **into `RCOEM-Google-DSC/Quiztopi-A:main`**.
6. Automated checks run. The PR merges only when every check is green **and** the reviews are done.
7. PRs are merged with **Squash and merge**, so the PR title becomes the commit on `main`.
8. Rebase on `upstream/main` every morning while your PR is open: `git fetch upstream && git rebase upstream/main`.

## 2. Branch names

`<type>/<short-description>`, lowercase words separated by hyphens. The prefix matches the commit type:

| Prefix | Use for | Example |
|---|---|---|
| `feature/` | new features (`feat`) | `feature/live-leaderboard` |
| `fix/` | bug fixes | `fix/quiz-timer-reset` |
| `chore/` | tooling, dependencies, Docker | `chore/docker-setup` |
| `ci/` | GitHub Actions | `ci/pr-checks` |
| `docs/` | documentation only | `docs/aws-infra-plan` |
| `test/` | tests only | `test/db-rls-pgtap` |
| `refactor/` | code changes with no behaviour change | `refactor/extract-score-logic` |

## 3. Commit messages (Conventional Commits)

```
<type>(<optional scope>): <short description in the imperative mood>
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`, `build`, `perf`, `revert`.
- Scopes we use: `auth`, `play`, `game`, `quizzes`, `results`, `leaderboard`, `profile`, `builder`, `admin`, `ui`,
  `db`, `content`, `api`, `identity`, `infra`, `docker`, `deploy`, `tooling`, `deps`.
- Use the imperative ("add", not "added"). Keep the subject under 72 characters. One logical change per commit.
- **Never** write messages like `update`, `changes`, `final fix` or `wip`.
- A breaking change uses `!` (`feat(api)!: rename health fields`) or a `BREAKING CHANGE:` footer. That bumps the major version.

The `commit-msg` hook (Husky + commitlint) rejects messages that don't follow these rules.

## 4. Pull request rules

### 4.1 Title
The PR title **must be a Conventional Commit** (`feat(leaderboard): add live updates with realtime`). A CI check
enforces this, because the title becomes the squash commit and decides the next version number.

### 4.2 Description
Fill in every section of the PR template:
- **What** changed (short list).
- **Why** (link the issue: `Closes #12`).
- **How it was tested** (commands you ran, and screenshots or a GIF for UI changes, on desktop **and** mobile width).

### 4.3 Approvals
- At least **1 approving review** from a teammate.
- **Plus approval from the code owner** of every area the PR touches (`.github/CODEOWNERS`).
- New commits pushed after approval **dismiss the old approval**, so the reviewer looks again.
- You cannot approve your own PR.

### 4.4 Author checklist (tick all before requesting review)
- [ ] Title is a Conventional Commit and the branch name matches the type.
- [ ] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass locally.
- [ ] New logic has tests (pure functions in `src/lib/**` must be unit-tested).
- [ ] No secrets, keys or `.env` files committed. New env vars are added to `.env.example` and the README table.
- [ ] UI changes checked at mobile width (375 px) and desktop, including loading, empty and error states.
- [ ] Database changes are a **new** migration plus regenerated `src/types/database.types.ts`.
- [ ] If you added a file, it is listed in `docs/blueprint/03-file-tree.md` and `04-file-table.md`.
- [ ] The PR is small (aim for under 400 changed lines) and does one thing.

### 4.5 Review comments
- Reviewers comment on **behaviour, readability, security and conventions**, not personal style. Prettier settles formatting.
- Prefix optional suggestions with `nit:`. Everything else must be addressed.
- The **author** replies to every comment, either with a fix commit or with a reason.
- The **reviewer who opened a thread resolves it** once satisfied. Authors don't resolve other people's threads.
- "Require conversation resolution before merging" is on, so open threads block the merge.
- Disagreement that lasts more than one round goes to the code owner of that area, then to the Team Lead.
- Aim to review within **24 hours** of being requested.

### 4.6 Contracts and shared files
Files listed in `docs/blueprint/05-cross-domain.md` need approval from **every** owner listed there. Changing a
shared contract (`src/types/domain.ts`, `src/config/game.ts`, database function signatures) needs a PR labelled
`contract-change` that updates `docs/blueprint/06-contracts.md` in the same PR.

## 5. Secrets
- Never commit secrets, API keys or `.env*` files (only `.env.example`). CI scans every PR for secrets.
- Real values live in **GitHub Secrets / Variables** and, for the servers, in AWS SSM Parameter Store.
- `NEXT_PUBLIC_*` values are visible to every visitor. Never put a secret in one.

## 6. Local setup
```bash
nvm use                      # Node 24 LTS (see .nvmrc)
npm ci
cp .env.example .env.local   # then fill in the values
npm run db:start             # local Supabase (needs Docker Desktop running)
npm run db:reset             # apply migrations + seed
npm run content:seed         # load the quiz library
npm run dev                  # http://localhost:3000
```

Useful commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run db:test`, `npm run db:types`,
`npm run content:check`, `npm run build`.

## 7. Database rules
- Create migrations with `npx supabase migration new <name>`. **Never edit a migration after it is merged.**
- Migrations must be **additive** (add tables or columns; don't drop or rename in the same release), so a rollback of
  the app still works.
- Enable RLS and write explicit `GRANT`s for every new table. Add a pgTAP test for any new policy.
