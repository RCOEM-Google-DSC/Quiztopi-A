# 7. Extension points guide

The base is built so new ideas are **added**, not rewritten. Each row says exactly where to work.
"No migration" means the existing `jsonb` placeholders (`quizzes.settings`, `attempts.settings`,
`attempts.boosters_used`, `profiles.inventory`) or text columns already cover it.

## 7.1 Summary

| Extension | How to extend it (one line) | Files touched | Migration? |
|---|---|---|---|
| **New game mode** | Add `src/lib/game/modes/<id>.ts` exporting a `GameMode`, add it to the list in `modes/index.ts`, put its numbers in `config/game.ts`. | 3 files + 1 test | **No.** `attempts.mode` is text, and boards are keyed by mode automatically. |
| **New booster** | Add `src/lib/game/boosters/<id>.ts` implementing `BoosterDefinition`, register it in `boosters/index.ts`, list its id in the modes that allow it. | 2–3 files + 1 test (+ a UI button once) | **No.** Uses `attempts.boosters_used` / `attempts.settings` and `profiles.inventory`. |
| **Achievements** | New feature folder `src/features/achievements/`, plus rules in `src/lib/game/achievements.ts`, checked by the engine when an attempt ends. | New folder + 1 engine hook + profile UI | **Yes, once:** `achievements` and `player_achievements` tables. |
| **Daily challenge** | Add a `daily` mode (as above) + a `daily_challenges` table pointing at one quiz per day + `src/features/daily/` and a `/daily` route. | New folder + 1 mode file + 1 route | **Yes, once:** the `daily_challenges` table. |
| **New category** | One migration inserting the category row + add the id to `CATEGORY_IDS` + a new `content/quizzes/<category>.json`. | 3 files | Yes, a tiny `insert`. |
| **New quiz content** | Add quizzes to an existing `content/quizzes/*.json` file. They go live on merge. | 1 file | No |
| **New skin** | Insert a row into `skins` (palette JSON) through a migration. `generateSkin()` already reads palettes. | 1 migration | Yes, a tiny `insert` |
| **New page / feature** | New `src/features/<name>/` folder + a route under `src/app/(game)/<name>/`. Add the nav item in `config/site.ts`. | New folder + 1 route + 1 config line | Only if it needs data |

## 7.2 Details

### New game mode: example "Speedrun" (10-second timer, ×1.5, no hearts)
```ts
// src/lib/game/modes/speedrun.ts
import { GAME_CONFIG } from "@/config/game";
import type { GameMode } from "../types";

export const speedrunMode: GameMode = {
  id: "speedrun", // never rename once players have used it: it is stored in attempts and boards
  label: "Speedrun",
  description: "Every question has a short fuse.",
  icon: "clock",
  rules: {
    lives: null,
    pointsMultiplier: GAME_CONFIG.modes.speedrun.multiplier,
    timer: "required",
    keepPointsOnDeath: true,
    allowedBoosters: [],
  },
};
// then: add speedrunMode to the list in modes/index.ts and `speedrun: { multiplier: 1.5 }` to GAME_CONFIG.modes
```
The mode picker, leaderboard tabs and engine read the registry, so they pick it up automatically. If the
mode needs a rule that `ModeRules` doesn't have yet (for example a per-mode timer length), add an **optional**
field to `ModeRules` in a `contract-change` PR and handle it in the pure functions (`timer.ts`, `scoring.ts`,
`lives.ts`) with tests.

### New booster: example "50/50"
1. `src/lib/game/boosters/fifty-fifty.ts` implements `onServeQuestion` and hides two wrong options. It picks
   them once and stores the choice in `attempts.settings.boosters[<questionId>]`, so a refresh shows the same two options.
2. Register it in `BOOSTER_REGISTRY` and add `"fifty-fifty"` to `allowedBoosters` of the modes that allow it.
3. Add a server action `activateBooster({ attemptId, boosterId })` to `src/features/play/actions.ts` (don't
   name it `useBooster`: the React hooks lint rule treats any `use…` function as a hook). The engine checks
   `maxPerAttempt` and the player's `profiles.inventory`, then appends to `attempts.boosters_used`.
4. The engine already calls `onServeQuestion` (in `getPlayState`) and `onGraded` (in `gradeAndApply`) for every
   active booster. Those are the only two hook points, which keeps boosters from spreading through the code.
5. Other examples: **skip** (`skipsQuestion: true`), **extra heart** (`onGraded` adds 1 to `livesAfter` once),
   **double points** (`onGraded` doubles `points` for the next answer).

### Achievements
- Migration: `achievements (id text PK, name, description, icon, sort_order)` and
  `player_achievements (user_id, achievement_id, unlocked_at, PK (user_id, achievement_id))`, with RLS: everyone reads,
  only the server writes.
- Rules as pure functions in `src/lib/game/achievements.ts`, for example `{ id: "first-death", check: (ctx) => ctx.status === "died" }`.
  Unit-test them.
- After `apply_answer` returns `finished` or `died`, the engine evaluates the rules and inserts any new unlocks with
  the admin client (`on conflict do nothing`).
- UI: `src/features/achievements/components/AchievementGrid.tsx` on the profile page. Optionally add
  `player_achievements` to the Realtime publication for a live "Achievement get!" toast.

### Daily challenge
- Migration: `daily_challenges (day date PK, quiz_id → quizzes, mode text default 'daily')`. An admin picks the
  quiz in `/admin` (or a `pg_cron` job picks a random official quiz each night).
- Add a `daily` mode (one attempt per day: the engine checks for an existing `daily` attempt for today before `start_attempt`).
- The daily board is just the per-quiz board for `(today's quiz_id, 'daily')`, so **no new Realtime work** is needed.
- UI: `src/features/daily/` + `src/app/(game)/daily/page.tsx` + a hotbar slot.

### New category
1. `supabase migration new add_category_<id>` → `insert into public.categories (id, name, description, icon, sort_order) values (...) on conflict do nothing;`
2. Add the id to `CATEGORY_IDS` in `src/lib/content/quiz-file-schema.ts`.
3. Create `content/quizzes/<id>.json` and run `npm run content:check`.
