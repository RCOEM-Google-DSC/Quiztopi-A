-- Core tables: profiles, quizzes, questions

create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  game_id      text unique,
  display_name text,
  role         text not null default 'player'
               check (role in ('player', 'host', 'admin')),
  created_at   timestamptz not null default now()
);

alter table public.profiles
  add column if not exists game_id text unique,
  add column if not exists role    text not null default 'player'
      check (role in ('player', 'host', 'admin'));

create or replace function public.allocate_game_id(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_id text := pg_catalog.upper(pg_catalog.replace(p_user_id::text, '-', ''));
  candidate text;
  attempt integer := 0;
begin
  loop
    candidate := case
      when attempt = 0 then 'PLAYER-' || pg_catalog.right(normalized_id, 8)
      else 'PLAYER-' || normalized_id || '-' || attempt::text
    end;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(candidate, 0)
    );

    if not exists (
      select 1
        from public.profiles p
       where p.game_id = candidate
         and p.id <> p_user_id
    ) then
      return candidate;
    end if;

    attempt := attempt + 1;
  end loop;
end;
$$;

revoke all on function public.allocate_game_id(uuid) from public, anon, authenticated;

create table if not exists public.quizzes (
  id                text primary key default gen_random_uuid()::text,
  creator_id        uuid references public.profiles (id) on delete set null,
  title             text not null check (btrim(title) <> ''),
  description       text,
  time_per_question integer not null default 30 check (time_per_question > 0),
  is_published      boolean not null default false,
  created_at        timestamptz not null default now()
);

alter table public.quizzes
  add column if not exists creator_id        uuid references public.profiles (id) on delete set null,
  add column if not exists description       text,
  add column if not exists time_per_question integer not null default 30,
  add column if not exists is_published      boolean not null default false;

-- Add defaults so quizzes created from the API can be inserted.
alter table public.quizzes
  alter column id set default gen_random_uuid()::text;
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'quizzes' and column_name = 'category') then
    alter table public.quizzes alter column category set default 'General';
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'quizzes' and column_name = 'difficulty') then
    alter table public.quizzes alter column difficulty set default 'Medium';
  end if;
end $$;

create table if not exists public.questions (
  id                uuid primary key default gen_random_uuid(),
  quiz_id           text not null references public.quizzes (id) on delete cascade,
  question_text     text not null check (btrim(question_text) <> ''),
  -- e.g. [{"id": 1, "text": "Option A"}, {"id": 2, "text": "Option B"}]
  options           jsonb not null
                    check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  correct_option_id integer not null,
  order_index       integer not null check (order_index > 0),
  points            integer not null default 100 check (points > 0),
  unique (quiz_id, order_index)
);
