# Quiztopia (Team A) project blueprint

The base plan for our Minecraft-themed quiz platform: decisions, database, file structure, ownership,
contracts and the 3-week work plan. **Read sections 1, 3 and 6 before writing code.**

| # | Section | Who must read it |
|---|---|---|
| 1 | [Assumptions and decisions](01-decisions.md) | Everyone |
| 2 | [Database outline](02-database.md) | DB1, DB2, BE1, BE2 |
| 3 | [File and folder tree](03-file-tree.md) | Everyone |
| 4 | [File-by-file table (owners)](04-file-table.md) | Everyone (find your rows) |
| 5 | [Cross-domain files](05-cross-domain.md) | Everyone |
| 6 | [Shared contracts](06-contracts.md) | Everyone |
| 7 | [Extension points](07-extension-points.md) | BE1, DB2, anyone adding a feature |
| 8 | [Work plan](08-work-plan.md) | Everyone |
| 9 | [Judging-criteria map](09-judging-map.md) | LEAD, OPS, demo presenters |
| 10 | [Risks and shortcuts](10-risks.md) | Everyone |

## How to use this plan
- The **tree (3)** and the **table (4)** must always match. Adding a file means adding it to both in the same PR.
- **Contracts (6)** change only through a PR labelled `contract-change`, approved by the owners it affects.
- Versions and platform facts were checked on **2 Nov 2026** against the npm registry, the `create-next-app@16.4.4`
  package, and official Next.js, Supabase, GitHub, Docker and AWS docs. Re-check them if you start much later.

## Open questions for the team (at most three)
1. **Is `RCOEM-Google-DSC/Quiztopi-A` public?** On GitHub Free, protected branches and rulesets only work on public repos.
   We need them for "merging blocked until checks pass". If it must stay private, the org needs a Team or Education plan.
2. **Can we get a domain?** For example, a free one through the GitHub Student Developer Pack. With one, the ALB gets an ACM
   certificate and HTTPS. Without one, we demo over HTTP on the ALB's AWS DNS name.
3. **Is our reading of "Game ID per login" right?** We assumed a *permanent* Game ID per player plus a fresh `attempt_id` for every
   quiz play. If the brief means a new ID for every login session, we would add a `sessions` table. It's a small change,
   but better decided in Week 1.
