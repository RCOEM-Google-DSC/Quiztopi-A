---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/FloatingHeader.tsx","src/app/login/page.tsx","src/app/signup/page.tsx","src/app/auth/callback/route.ts","src/app/dashboard/page.tsx","src/app/profile/page.tsx","src/app/quizzes/page.tsx","src/app/leaderboard/page.tsx","src/app/quizzes/[id]/result/page.tsx"]
---

# Homepage surface brief

## Scope and mode

Quiztopi homepage, Persuade. The visual world carries into authentication, welcome, quiz, account, and leaderboard pages.

## Audience and job

Developers and programming learners want to practice software-development concepts through focused quizzes.

## Action and proof

Primary action: browse quizzes. Prove the experience with an actual quiz question and real quiz topics already in the repository; do not imply sample activity is live account data.

## Constraints

Keep email and Google sign-in, quiz flows, score saving, dashboard, profile, and leaderboard working. After a successful email or Google sign-in, show a welcome page with an explicit continue action. Provide clear Home, Quizzes, Dashboard, Profile, and Leaderboard navigation. Use Quiztopi as the product name.

## Open decisions

None for this surface.

## Direction contract

THESIS: Quiztopi is an annotated standard of developer challenges, where each real question tests a concept. Refuse the default headline-over-cards landing page.

OWN-WORLD: Use the selected RFC sheet's paper, ink, and redline vocabulary as page structure: numbered clauses, margin notes, code specimens, correction marks, and disciplined rules. Keep the primary action unmistakable.

STORY: Visitors see a real question, understand how a focused quiz works, then browse the quiz library. Authenticated users can move to welcome, dashboard, profile, and leaderboard through the same navigation system.

FIRST VIEWPORT: A full-width numbered standard opens directly on one real Dijkstra question and its answer choices. The question is the main field; compact annotations identify its topic and difficulty. Place one prominent Browse quizzes action with the question, not in a distant card row. Keep Home, Quizzes, Leaderboard, and account navigation available.

FORM: The Annotated Standard, Impeccable's grounded pick, candidate 1. SEED REFERENCE: seed:9757acb5be80669f. Code-led build.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
