-- One row per quiz attempt, plus the answers given in that attempt.
-- Retakes are allowed (many attempts per user per quiz).

create table public.quiz_attempts (
  id           uuid primary key default gen_random_uuid(),
  quiz_id      text not null references public.quizzes (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  score        integer not null default 0 check (score >= 0),
  xp              integer not null default 0 check (xp >= 0),
  total_questions integer not null default 0,
  correct_count   integer not null default 0,
  completed_at timestamptz,
  created_at   timestamptz not null default now()
);

create table public.quiz_answers (
  id                 uuid primary key default gen_random_uuid(),
  attempt_id         uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id        uuid not null references public.questions (id) on delete cascade,
  selected_option_id integer,
  is_correct         boolean not null default false,
  created_at         timestamptz not null default now(),
  -- stops the same question being counted twice in one attempt
  unique (attempt_id, question_id)
);
