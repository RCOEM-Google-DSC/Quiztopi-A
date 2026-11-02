-- Attempt tables: attempts, graded answers and the per-quiz leaderboard.
-- Players can only READ their own rows; every write goes through the server (service_role).

-- ---------------------------------------------------------------------------
-- attempts: one play of one quiz. id = the attempt_id.
-- Hearts, timer and score live here and are changed only by the server.
-- ---------------------------------------------------------------------------
create table public.attempts (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references public.profiles (id) on delete cascade,
  quiz_id                     uuid not null references public.quizzes (id) on delete restrict,
  mode                        text not null check (mode ~ '^[a-z][a-z0-9-]*$'),  -- id from the mode registry
  status                      text not null default 'in_progress'
                                check (status in ('in_progress', 'finished', 'died', 'abandoned')),
  question_ids                uuid[] not null check (cardinality(question_ids) between 1 and 50),
  current_index               int  not null default 0 check (current_index >= 0),  -- 0-based
  current_question_started_at timestamptz,
  lives_remaining             int check (lives_remaining >= 0),  -- null = unlimited
  max_lives                   int check (max_lives > 0),
  score                       int not null default 0 check (score >= 0),
  correct_count               int not null default 0,
  rules                       jsonb not null,          -- snapshot of the mode rules at start
  settings                    jsonb not null default '{}'::jsonb,
  boosters_used               jsonb not null default '[]'::jsonb,  -- booster placeholder
  started_at                  timestamptz not null default now(),
  finished_at                 timestamptz
);
alter table public.attempts enable row level security;
-- One active attempt per player.
create unique index attempts_one_active_per_user_idx on public.attempts (user_id) where status = 'in_progress';
create index attempts_history_idx on public.attempts (user_id, started_at desc);
create index attempts_quiz_idx on public.attempts (quiz_id);

-- ---------------------------------------------------------------------------
-- attempt_answers: one graded answer. The primary key makes double-scoring impossible.
-- correct_option_id and explanation are copied at grading time so old results stay accurate.
-- ---------------------------------------------------------------------------
create table public.attempt_answers (
  attempt_id         uuid not null references public.attempts (id) on delete cascade,
  question_id        uuid not null references public.questions (id) on delete restrict,
  question_index     int  not null,
  selected_option_id text check (selected_option_id in ('a', 'b', 'c', 'd')),  -- null = timed out
  correct_option_id  text not null check (correct_option_id in ('a', 'b', 'c', 'd')),
  explanation        text,
  is_correct         boolean not null,
  timed_out          boolean not null default false,
  points_awarded     int not null default 0,
  time_taken_ms      int not null default 0,
  answered_at        timestamptz not null default now(),
  primary key (attempt_id, question_id)
);
alter table public.attempt_answers enable row level security;
create index attempt_answers_question_idx on public.attempt_answers (question_id);

-- ---------------------------------------------------------------------------
-- leaderboard_entries: best score per player per quiz per mode (a Realtime table).
-- ---------------------------------------------------------------------------
create table public.leaderboard_entries (
  quiz_id         uuid not null references public.quizzes (id) on delete cascade,
  mode            text not null,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  best_score      int  not null default 0,
  best_attempt_id uuid not null references public.attempts (id) on delete cascade,
  achieved_at     timestamptz not null default now(),
  game_id         text not null,
  display_name    text not null,
  skin_id         text not null,
  skin_seed       text not null,
  primary key (quiz_id, mode, user_id)
);
alter table public.leaderboard_entries enable row level security;
create index leaderboard_entries_ranking_idx
  on public.leaderboard_entries (quiz_id, mode, best_score desc, achieved_at);
create index leaderboard_entries_user_idx on public.leaderboard_entries (user_id);
create index leaderboard_entries_attempt_idx on public.leaderboard_entries (best_attempt_id);

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
revoke all on public.attempts, public.attempt_answers, public.leaderboard_entries
  from anon, authenticated;

grant select on public.attempts, public.attempt_answers to authenticated;
grant select on public.leaderboard_entries to anon, authenticated;

grant select, insert, update, delete
  on public.attempts, public.attempt_answers, public.leaderboard_entries
  to service_role;
