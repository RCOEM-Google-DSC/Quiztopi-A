<!--
PR title must be a Conventional Commit, e.g. `feat(leaderboard): add live updates with realtime`.
It becomes the squash-merge commit on main and decides the next version.
-->

## What
<!-- Short list of what changed. -->
-

## Why
<!-- The reason or the issue it solves. -->
Closes #

## How it was tested
<!-- Commands you ran, manual steps, and screenshots/GIFs for UI changes (mobile + desktop). -->
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Manual check:

## Screenshots
<!-- UI changes only. Delete this section otherwise. -->

## Author checklist
- [ ] Title is a Conventional Commit and the branch name matches its type (`feature/`, `fix/`, `chore/`, …)
- [ ] New logic has tests
- [ ] No secrets, keys or `.env` files; new env vars added to `.env.example` and the README
- [ ] UI checked at 375 px and desktop, with loading / empty / error states
- [ ] Database change = new migration + regenerated `src/types/database.types.ts`
- [ ] New files added to `docs/blueprint/03-file-tree.md` and `04-file-table.md`
- [ ] Small and focused (one concern, ideally under 400 changed lines)
