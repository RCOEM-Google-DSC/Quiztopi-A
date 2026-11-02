# Boosters (extension point)

Boosters are one-off power-ups a player can use during an attempt: 50/50, skip, extra heart, double points…
The registry in `index.ts` is **empty on purpose**. The types and the database placeholders are ready, so adding
the first booster needs **no migration**.

## Where boosters plug in
The engine (`src/lib/game/engine.ts`) has exactly two hook points:

| Hook | Called from | Use it to |
|---|---|---|
| `onServeQuestion(question, ctx)` | `getPlayState` (when a question is handed to the player) | change what the player sees, e.g. hide two wrong options |
| `onGraded(outcome, ctx)` | `gradeAndApply` (after the pure rules grade an answer) | change the result, e.g. double the points or give back a heart |

`skipsQuestion: true` marks a booster that passes a question without grading it.

## Data it can use (already in the schema)
- `profiles.inventory` (jsonb): how many of each booster a player owns.
- `attempts.boosters_used` (jsonb array): which boosters were used in this attempt, and on which question.
- `attempts.settings` (jsonb): per-attempt booster state, e.g. the two options 50/50 hid, so a refresh shows the same ones.

## Adding one (example: 50/50)
1. Create `fifty-fifty.ts` implementing `BoosterDefinition` with `onServeQuestion`.
2. Add it to `BOOSTER_REGISTRY` in `index.ts`.
3. Add `"fifty-fifty"` to `allowedBoosters` in the modes that allow it (`src/lib/game/modes/*.ts`).
4. Add a server action `activateBooster({ attemptId, boosterId })` in `src/features/play/actions.ts`. Don't name it
   `useBooster`, because the React hooks lint rule treats `use…` functions as hooks.
5. Unit-test the hook functions like the other pure rules in `tests/unit/`.
