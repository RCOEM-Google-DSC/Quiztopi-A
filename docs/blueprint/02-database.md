# 2. Database outline (Supabase PostgreSQL 17)

Outline only. DB1 and DB2 turn this into migrations. Owners: **DB1** owns tables, RLS, grants and the builder
RPC (`save_quiz`). **DB2** owns the identity and game functions, triggers, Realtime and seed/content data.

## 2.1 Relationships

```mermaid
erDiagram
  skins ||--o{ profiles : "worn by"
  profiles ||--|| player_stats : "has"
  profiles |o--o{ quizzes : "creates"
  categories ||--o{ quizzes : "groups"
  quizzes ||--o{ questions : "contains"
  questions ||--|| question_answers : "answer key"
  profiles ||--o{ attempts : "plays"
  quizzes ||--o{ attempts : "played in"
  attempts ||--o{ attempt_answers : "records"
  questions ||--o{ attempt_answers : "answered in"
  quizzes ||--o{ leaderboard_entries : "ranks"
  profiles ||--o{ leaderboard_entries : "best scores"
```

`profiles.id` is the same UUID as `auth.users.id`. Deleting a user cascades to their profile, stats,
attempts and leaderboard rows.

## 2.2 Tables

All primary keys are UUIDs (`gen_random_uuid()`), slugs, or composite keys, so **no sequences need grants**.
Every table has `created_at timestamptz default now()`. Mutable tables also have `updated_at`, kept fresh by a
trigger.

| Table | Key columns | Purpose |
|---|---|---|
| `categories` | `id text PK` (slug such as `mobs`), `name`, `description`, `icon`, `sort_order int` | Fixed list of quiz categories, used by the catalogue filters. |
| `skins` | `id text PK` (such as `default`, `ember`), `name`, `palette jsonb`, `unlock_rule jsonb null` (null = free), `sort_order` | Preset looks a player can pick. The pixel art itself is generated in TypeScript. |
| `profiles` | `id uuid PK → auth.users ON DELETE CASCADE`, `game_id text UNIQUE NOT NULL`, `display_name text` (3–20 chars), `skin_id text → skins default 'default'`, `skin_seed text` (defaults to `game_id`), `role text check in ('player','admin') default 'player'`, `inventory jsonb default '{}'` (booster placeholder), `updated_at` | One row per player, created by the sign-up trigger. |
| `player_stats` | `user_id uuid PK → profiles ON DELETE CASCADE`, `total_points int default 0`, `quizzes_completed int`, `attempts_played int`, `hard_deaths int`, plus copies of `game_id`, `display_name`, `skin_id`, `skin_seed`, and `updated_at` | **Source of the global leaderboard and a Realtime table.** The copied player fields let one Realtime event be drawn without another query. |
| `quizzes` | `id uuid PK`, `slug text UNIQUE`, `title`, `description`, `category_id → categories`, `difficulty text check in ('easy','medium','hard')`, `cover text` (preset key such as `grass`, `nether`), `status text check in ('draft','published') default 'draft'`, `is_official bool default false`, `created_by uuid null → profiles ON DELETE SET NULL` (null = seeded library quiz, or an author who deleted their account), `default_time_limit_sec int null` (5–120), `question_count int default 0` (kept by trigger), `settings jsonb default '{}'`, `published_at`, `updated_at` | One quiz, either from the library or from the Quiz Builder. |
| `questions` | `id uuid PK`, `quiz_id → quizzes ON DELETE CASCADE`, `position int`, `prompt text`, `options jsonb` (2–4 items of `{ "id": "a", "text": "…" }`), `time_limit_sec int null`, `settings jsonb`, `UNIQUE (quiz_id, position) DEFERRABLE INITIALLY DEFERRED`, `updated_at` | Question text and options, handed to players one at a time by the server. **It contains no answer.** The unique key is deferrable so reordering inside one transaction works. |
| `question_answers` | `question_id uuid PK → questions ON DELETE CASCADE`, `correct_option_id text check in ('a','b','c','d')`, `explanation text null` | **The private answer key**, kept in its own table so no query or policy on `questions` can leak it. |
| `attempts` | `id uuid PK` (**the `attempt_id`**), `user_id → profiles ON DELETE CASCADE`, `quiz_id → quizzes ON DELETE RESTRICT`, `mode text` (an id from the mode registry), `status text check in ('in_progress','finished','died','abandoned')`, `question_ids uuid[]` (order for this play), `current_index int default 0` (0-based), `current_question_started_at timestamptz null`, `lives_remaining int null` (null = unlimited), `max_lives int null`, `score int default 0`, `correct_count int default 0`, `rules jsonb` (snapshot of the mode rules at start), `settings jsonb default '{}'`, `boosters_used jsonb default '[]'` (placeholder), `started_at`, `finished_at` | One play of one quiz. Hearts, timer and score live here and are **changed only by the server**. A partial unique index on `(user_id) WHERE status = 'in_progress'` allows one active attempt per player. |
| `attempt_answers` | `attempt_id → attempts ON DELETE CASCADE`, `question_id → questions ON DELETE RESTRICT`, `question_index int`, `selected_option_id text null` (null = timed out), `correct_option_id text` and `explanation text null` (both copied from the answer key at grading time), `is_correct bool`, `timed_out bool`, `points_awarded int`, `time_taken_ms int`, `answered_at`; **PK `(attempt_id, question_id)`** | One graded answer. The PK makes double-scoring impossible. `RESTRICT` stops anyone deleting a question that has been played. Copying the correct option keeps old results accurate if the quiz is edited later. |
| `leaderboard_entries` | **PK `(quiz_id, mode, user_id)`** (`quiz_id → quizzes ON DELETE CASCADE`, `user_id → profiles ON DELETE CASCADE`), `best_score int`, `best_attempt_id uuid → attempts ON DELETE CASCADE`, `achieved_at timestamptz`, plus copies of `game_id`, `display_name`, `skin_id`, `skin_seed` | **One row per player per quiz per mode, holding their best score.** This is the per-quiz board and a Realtime table. |

### Indexes (beyond primary and unique keys)
- `leaderboard_entries (quiz_id, mode, best_score desc, achieved_at)`: top-N per quiz board. Ties go to whoever got the score first.
- `player_stats (total_points desc, updated_at)`: global top-N.
- `attempts (user_id, started_at desc)`: profile history. Also the partial unique index above.
- `quizzes (status, category_id, difficulty)` and `quizzes (created_by)`: catalogue filters and "My quizzes".
- `attempt_answers (question_id)`: used by the RLS check on `questions`. Supabase advises indexing the columns that policies use.

## 2.3 Grants and RLS

Two rules:
1. **RLS is enabled on every table.**
2. Grants are **explicit in the migrations**. Supabase no longer exposes new tables to the API without a `GRANT`, and we set
   `auto_expose_new_tables = false` locally to match. `service_role` gets `select, insert, update, delete` on
   every table (used by the game engine and the seed script, and it bypasses RLS). `anon` and `authenticated` get
   only what is listed below.

Policies use `(select auth.uid())` instead of `auth.uid()`, the Supabase performance tip: the value is computed
once per query instead of once per row. Admin checks call `public.is_admin()` (see 2.4), and policies that use it
are declared `to authenticated` only.

| Table | Grants to `anon` / `authenticated` | Policy, in one line each |
|---|---|---|
| `categories` | select / select | **Everyone can read categories.** No write policy (changed only by migrations and seed). |
| `skins` | select / select | **Everyone can read skins.** No write policy. |
| `profiles` | — / select, plus `update (display_name, skin_id)` only (column grant) | **Logged-in players can read profiles** (no email is stored here). **A player can update only their own row**, and the column grant means only name and skin. `role`, `game_id` and `inventory` can't be touched. No insert (trigger) or delete (cascade). |
| `player_stats` | select / select | **Everyone can read the global board.** No write policy: only the `on_attempt_finished` trigger writes it. |
| `quizzes` | select / select, insert, delete, plus `update` on (`title`, `description`, `category_id`, `difficulty`, `cover`, `status`, `default_time_limit_sec`, `settings`, `published_at`) | Read: **published quizzes are visible to everyone**, **authors also see their own drafts**, **admins see everything**. Insert: **a logged-in user can create a quiz only as themselves, never as official** (`created_by = uid and is_official = false`). Update: **authors edit their own quizzes, admins edit any.** Delete: **authors delete their own drafts, admins delete any.** A played quiz can't be deleted because `attempts` uses `RESTRICT`. `is_official` is changed only by the admin server action, using the secret key after `requireAdmin()`. |
| `questions` | — / select, insert, update, delete | Read: **authors and admins read the questions of their quizzes**, and **a player can read a question only after answering it in an attempt that has ended** (for the results page). **Players cannot list questions in advance.** During play, the server serves the current question. Write: **only the quiz author or an admin.** |
| `question_answers` | — / select, insert, update, delete | **Only the quiz author and admins can read or write the answer key.** Players never read this table. Their results use the copy in `attempt_answers`. |
| `attempts` | — / select | **A player can read only their own attempts. Admins can read all** (for stats). **No insert, update or delete policy:** only the server engine writes attempts. |
| `attempt_answers` | — / select | **A player can read their own answers only after that attempt has ended**, so the correct answers are revealed after finishing, never during play. No write policy. |
| `leaderboard_entries` | select / select | **Everyone can read boards.** No write policy: only the trigger writes. |

## 2.4 Functions and triggers (DB2)

Functions in `public` are executable by `PUBLIC`, `anon` and `authenticated` by default. **Every function below
starts with `revoke execute … from public, anon, authenticated`**, then grants only the role named in the table.
`security definer` functions always `set search_path = ''` and use schema-qualified names. Postgres arrays start
at index **1**, so the current question is `question_ids[current_index + 1]`.

| Function / trigger | Kind | Who may call it | What it does |
|---|---|---|---|
| `is_admin()` | `security definer`, `stable`, returns boolean | `authenticated` | True if the caller's profile has `role = 'admin'`. Security definer avoids an RLS loop on `profiles`. |
| `generate_game_id()` | plain function | nobody (internal) | Picks a word from a fixed list of generic words plus 4 uppercase hex digits (`EMBER-4F2A`), retrying until unique. The `UNIQUE` constraint is the final guard. |
| `handle_new_user()` → trigger `on_auth_user_created` **after insert on `auth.users`** | `security definer` | trigger only | Creates the `profiles` row (Game ID, display name taken from sign-up metadata or the Google name) and the `player_stats` row. **It must never fail**, because a failing trigger blocks sign-up. If the name is missing or not 3–20 characters, it uses the Game ID instead. |
| `sync_player_display()` → trigger after update of `display_name, skin_id, skin_seed` on `profiles` | `security definer` | trigger only | Copies the new name and skin into `player_stats` and `leaderboard_entries`, so live boards show the change. |
| `touch_updated_at()` → before update on `profiles`, `quizzes`, `questions` | plain | trigger only | Sets `updated_at = now()`. |
| `update_question_count()` → after insert/delete on `questions` | `security definer` | trigger only | Keeps `quizzes.question_count` correct, so players can see counts without reading questions. |
| `start_attempt(p_user_id, p_quiz_id, p_mode, p_question_ids, p_max_lives, p_rules)` | `security invoker` | **`service_role` only** | In one transaction: marks the player's old `in_progress` attempt `abandoned`, inserts the new attempt and returns its id. |
| `serve_current_question(p_attempt_id, p_user_id)` | `security invoker` | **`service_role` only** | Checks ownership and status, stamps `current_question_started_at = now()` **only if it is still empty**, and returns the public question, the raw time limits and `elapsed_ms`, measured on the **database clock**. TypeScript turns these into `timeLimitMs` and `remainingMs`, so the timer rules live in one place. |
| `get_grading_context(p_attempt_id, p_user_id)` | `security invoker` | **`service_role` only** | Returns everything needed to grade the current answer in one round trip: the attempt state and rules, the current question id, `elapsed_ms` (database clock), the raw time limits, the quiz difficulty and the `correct_option_id`. Raises `not_served` if the question was never handed out. |
| `apply_answer(p_attempt_id, p_expected_index, p_question_id, p_selected_option, p_is_correct, p_timed_out, p_points, p_time_taken_ms, p_lives_after, p_next_status)` | `security invoker` | **`service_role` only** | Locks the attempt row (`for update`) and checks it is still `in_progress` at `p_expected_index` with the expected question. Inserts the `attempt_answers` row, copying `correct_option_id` and `explanation` from `question_answers`, then updates score, hearts, index and status, and clears `current_question_started_at`. On `died` with `keepPointsOnDeath = false` in `attempts.rules`, the score becomes 0. It raises `stale_attempt` if anything doesn't match, which is how double-submits fail safely. |
| `on_attempt_finished()` → trigger after update of `status` on `attempts`, **when the status changes from `in_progress` to `finished` or `died`** | `security definer` | trigger only | Unless the player wrote the quiz: upserts `leaderboard_entries` with `greatest(best_score, new score)`. Adds the improvement (delta) to `player_stats.total_points` **only for official quizzes**. Increments `attempts_played` every time, `quizzes_completed` when the status is `finished`, and `hard_deaths` when it is `died`. |
| `enforce_publish_rules()` → trigger **before insert or update of `status`** on `quizzes` (DB1, builder migration) | plain | trigger only | When a quiz becomes `published`: requires 3–50 questions, 2–4 options each, and an answer key whose `correct_option_id` is one of that question's options. Otherwise it raises `not_publishable`. **This is needed because authors have a column grant on `status`**: without it, anyone could publish a broken quiz through the REST API and skip the server action's checks. |
| `save_quiz(p_quiz_id, p_payload jsonb)` | **`security invoker`** (RLS applies) | `authenticated` | The Quiz Builder save. In one transaction it updates quiz fields, upserts questions and answer keys, reorders positions and deletes removed questions. Deleting a played question fails with a foreign-key error, which the action turns into a friendly message. |

## 2.5 Realtime (DB2)

```sql
alter publication supabase_realtime add table public.leaderboard_entries, public.player_stats;
```

- Subscribers get only rows their RLS lets them read. Both tables are readable by everyone, which is fine because they hold no private data.
- We subscribe to **INSERT and UPDATE only**. Supabase does not apply RLS or filters to DELETE events without `replica identity full`. Rows are only removed when a user is deleted, and the client's periodic resync handles that.
- Per-quiz board: filter `quiz_id=eq.<quizId>`, and the client skips rows for the other mode.

## 2.6 Seed data (DB2)

| What | Where | How |
|---|---|---|
| Categories and skins (reference data) | `supabase/migrations/…100_core_tables.sql` (`insert … on conflict do nothing`) | They are **in a migration, not in `seed.sql`**. `seed.sql` only runs on a local `supabase db reset`, never in production, while migrations run everywhere. A new category later = a small new migration. |
| Local-only fixtures | `supabase/seed.sql` | Loaded by `supabase db reset` (`[db.seed] sql_paths = ["./seed.sql"]` is already in `config.toml`). It starts as a comment. Put local test data here, never production data. |
| Library quizzes | `content/quizzes/*.json` | `npm run content:seed` runs `scripts/seed-content.ts`. It validates with Zod, then upserts with the secret key. Quizzes are matched by `slug`, questions by `(quiz_id, position)`. All library quizzes get `is_official = true`, `status = 'published'` and `created_by = null`. Safe to run again. **The deploy workflow runs it against production after `supabase db push`**, so a merged content PR goes live automatically. |
| Admin user | none | Sign up normally, then run `update public.profiles set role = 'admin' where game_id = 'XXXX-0000';` in Studio. |
