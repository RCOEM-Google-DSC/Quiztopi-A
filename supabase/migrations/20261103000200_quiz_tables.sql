-- Quiz tables: quizzes, questions and the PRIVATE answer key.

-- ---------------------------------------------------------------------------
-- quizzes: library quizzes (created_by = null) and Quiz Builder quizzes
-- ---------------------------------------------------------------------------
create table public.quizzes (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique
                           check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title                  text not null check (char_length(title) between 3 and 80),
  description            text not null default '' check (char_length(description) <= 300),
  category_id            text not null references public.categories (id),
  difficulty             text not null check (difficulty in ('easy', 'medium', 'hard')),
  cover                  text not null default 'grass',
  status                 text not null default 'draft' check (status in ('draft', 'published')),
  is_official            boolean not null default false,
  -- null = seeded library quiz, or an author who deleted their account
  created_by             uuid default auth.uid() references public.profiles (id) on delete set null,
  default_time_limit_sec int check (default_time_limit_sec between 5 and 120),
  question_count         int not null default 0,   -- kept up to date by a trigger
  settings               jsonb not null default '{}'::jsonb,
  published_at           timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
alter table public.quizzes enable row level security;
create index quizzes_catalogue_idx on public.quizzes (status, category_id, difficulty);
create index quizzes_created_by_idx on public.quizzes (created_by);

-- ---------------------------------------------------------------------------
-- questions: prompt + 2-4 options. NO answer in this table.
-- Players never read it directly: the server hands out one question at a time.
-- ---------------------------------------------------------------------------
create table public.questions (
  id             uuid primary key default gen_random_uuid(),
  quiz_id        uuid not null references public.quizzes (id) on delete cascade,
  position       int  not null check (position >= 0),
  prompt         text not null check (char_length(prompt) between 1 and 300),
  -- [{ "id": "a", "text": "..." }, ...]
  options        jsonb not null
                   check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 4),
  time_limit_sec int check (time_limit_sec between 5 and 120),
  settings       jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- Not deferrable on purpose: it is the ON CONFLICT target for the content seed's upsert.
  constraint questions_quiz_position_key unique (quiz_id, position)
);
alter table public.questions enable row level security;

-- ---------------------------------------------------------------------------
-- question_answers: the private answer key, in its own table so no policy on
-- questions can ever leak it. Only quiz authors, admins and the server can read it.
-- ---------------------------------------------------------------------------
create table public.question_answers (
  question_id       uuid primary key references public.questions (id) on delete cascade,
  correct_option_id text not null check (correct_option_id in ('a', 'b', 'c', 'd')),
  explanation       text check (char_length(explanation) <= 300),
  created_at        timestamptz not null default now()
);
alter table public.question_answers enable row level security;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
revoke all on public.quizzes, public.questions, public.question_answers from anon, authenticated;

grant select on public.quizzes to anon, authenticated;
-- New quizzes always start as drafts by their creator: status, is_official, created_by,
-- question_count and published_at can't be set on insert.
grant insert (slug, title, description, category_id, difficulty, cover, default_time_limit_sec, settings)
  on public.quizzes to authenticated;
grant update (title, description, category_id, difficulty, cover, status, default_time_limit_sec,
              settings, published_at)
  on public.quizzes to authenticated;
grant delete on public.quizzes to authenticated;

grant select, insert, update, delete on public.questions, public.question_answers to authenticated;

grant select, insert, update, delete on public.quizzes, public.questions, public.question_answers
  to service_role;
