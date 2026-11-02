# Quiz content

The ready-made quiz library lives here: **one JSON file per category** in `content/quizzes/`. Each team member owns
one file (see `docs/blueprint/08-work-plan.md`), so content arrives as small, easy-to-review PRs.

## Commands
```bash
npm run content:check   # validate every file (no database needed); runs in CI on every PR
npm run content:seed    # load the files into Supabase (local, or production from the deploy workflow)
```

## File format
```json
{
  "category": "mobs",
  "quizzes": [
    {
      "slug": "mobs-basics",
      "title": "Mob Basics",
      "description": "Friendly, neutral or hostile?",
      "difficulty": "easy",
      "cover": "grass",
      "defaultTimeLimitSec": null,
      "questions": [
        {
          "prompt": "Example question text?",
          "options": [
            { "id": "a", "text": "First option" },
            { "id": "b", "text": "Second option" },
            { "id": "c", "text": "Third option" }
          ],
          "correct": "b",
          "timeLimitSec": null,
          "explanation": "One sentence shown on the results page."
        }
      ]
    }
  ]
}
```

## Rules (checked automatically)
- The file name is `<category>.json`, and `category` is one of: `mobs`, `biomes`, `redstone`, `crafting`,
  `enchanting-brewing`, `nether-end`, `history-updates`, `speedrun-trivia`.
- `slug`: lowercase words with hyphens, unique across **all** files, and **never changed** once merged.
- `difficulty`: `easy` (10 points per answer), `medium` (20) or `hard` (30).
- `cover`: `grass`, `dirt`, `stone`, `planks` or `obsidian`.
- 3–50 questions per quiz. Each question has 2–4 options with ids `a`, `b`, `c`, `d` **in that order**.
- `correct` is one of the question's option ids.
- `timeLimitSec` / `defaultTimeLimitSec`: 5–120 seconds, or `null` (untimed in Normal mode; Hard mode then uses 20 s).

## Writing good questions
- Write your own questions. Don't copy text from wikis.
- Facts only, with one clearly correct answer. Avoid "which is the best…".
- Keep options a similar length so the answer doesn't stand out.
- Add a one-sentence `explanation`. Players see it on the results page.
- **After a quiz is merged, only append questions or fix typos in place. Never reorder or delete them**: the seed matches
  questions by position, and old results point at those rows.
