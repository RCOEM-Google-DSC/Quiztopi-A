-- QuizCraft / Quiztopi — Complete Idempotent Schema Setup
-- Run this ONCE in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Safe to re-run on an empty database or partially migrated database.

create extension if not exists "pgcrypto";

-- 1. Core tables
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  game_id      text unique,
  display_name text,
  avatar_url   text,
  role         text not null default 'player'
               check (role in ('player', 'host', 'admin')),
  created_at   timestamptz not null default now()
);

alter table public.profiles
  add column if not exists game_id    text,
  add column if not exists avatar_url text,
  add column if not exists role       text not null default 'player';

-- Allow nullable display_name & unique game_id safely
alter table public.profiles alter column display_name drop not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_game_id_key'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles add constraint profiles_game_id_key unique (game_id);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('player', 'host', 'admin'));
  end if;
end $$;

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

alter table public.quizzes alter column id set default gen_random_uuid()::text;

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
  options           jsonb not null
                    check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  correct_option_id integer not null,
  order_index       integer not null check (order_index > 0),
  points            integer not null default 100 check (points > 0),
  unique (quiz_id, order_index)
);

create table if not exists public.quiz_attempts (
  id                 uuid primary key default gen_random_uuid(),
  quiz_id            text not null references public.quizzes (id) on delete cascade,
  quiz_name          text,
  user_id            uuid not null references public.profiles (id) on delete cascade,
  score              integer not null default 0 check (score >= 0),
  xp                 integer not null default 0 check (xp >= 0),
  total_questions    integer not null default 0,
  correct_count      integer not null default 0,
  time_taken_seconds integer check (time_taken_seconds is null or (time_taken_seconds >= 0 and time_taken_seconds <= 86400)),
  completed_at       timestamptz,
  created_at         timestamptz not null default now()
);

alter table public.quiz_attempts
  add column if not exists quiz_name          text,
  add column if not exists time_taken_seconds integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'quiz_attempts_time_taken_seconds_check'
      and conrelid = 'public.quiz_attempts'::regclass
  ) then
    alter table public.quiz_attempts
      add constraint quiz_attempts_time_taken_seconds_check
      check (time_taken_seconds is null or (time_taken_seconds >= 0 and time_taken_seconds <= 86400));
  end if;
end $$;

create table if not exists public.quiz_answers (
  id                 uuid primary key default gen_random_uuid(),
  attempt_id         uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id        uuid not null references public.questions (id) on delete cascade,
  selected_option_id integer,
  is_correct         boolean not null default false,
  created_at         timestamptz not null default now(),
  unique (attempt_id, question_id)
);

-- 2. Indexes
create index if not exists idx_questions_quiz       on public.questions (quiz_id, order_index);
create index if not exists idx_quizzes_published    on public.quizzes (is_published, created_at desc);
create index if not exists idx_attempts_user        on public.quiz_attempts (user_id, created_at desc);
create index if not exists idx_attempts_leaderboard on public.quiz_attempts (quiz_id, score desc, completed_at);
create index if not exists idx_answers_attempt      on public.quiz_answers (attempt_id);

-- 3. Auto-create profiles on signup + backfill any existing auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_game_id text;
begin
  v_game_id := public.allocate_game_id(new.id);

  loop
    begin
      insert into public.profiles (id, display_name, game_id, avatar_url, role)
      values (
        new.id,
        coalesce(
          nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
          nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
          nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
          split_part(coalesce(new.email, ''), '@', 1),
          'player'
        ),
        v_game_id,
        coalesce(
          nullif(btrim(new.raw_user_meta_data ->> 'avatar_url'), ''),
          nullif(btrim(new.raw_user_meta_data ->> 'picture'), '')
        ),
        'player'
      )
      on conflict (id) do nothing;
      return new;
    exception when unique_violation then
      v_game_id := public.allocate_game_id(new.id);
    end;
  end loop;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users who signed up BEFORE the trigger existed.
do $$
declare
  v_user record;
  v_game_id text;
begin
  for v_user in
    select id, email, raw_user_meta_data
      from auth.users
     order by id
  loop
    select nullif(p.game_id, '')
      into v_game_id
      from public.profiles p
     where p.id = v_user.id;

    if v_game_id is null then
      v_game_id := public.allocate_game_id(v_user.id);
    end if;

    loop
      begin
        insert into public.profiles as existing_profile (
          id, display_name, game_id, avatar_url, role
        )
        values (
          v_user.id,
          coalesce(
            nullif(btrim(v_user.raw_user_meta_data ->> 'display_name'), ''),
            nullif(btrim(v_user.raw_user_meta_data ->> 'name'), ''),
            nullif(btrim(v_user.raw_user_meta_data ->> 'full_name'), ''),
            split_part(coalesce(v_user.email, ''), '@', 1),
            'player'
          ),
          v_game_id,
          coalesce(
            nullif(btrim(v_user.raw_user_meta_data ->> 'avatar_url'), ''),
            nullif(btrim(v_user.raw_user_meta_data ->> 'picture'), '')
          ),
          'player'
        )
        on conflict (id) do update
          set game_id = coalesce(
                nullif(existing_profile.game_id, ''),
                excluded.game_id
              ),
              display_name = coalesce(
                nullif(existing_profile.display_name, ''),
                excluded.display_name
              ),
              avatar_url = coalesce(
                existing_profile.avatar_url,
                excluded.avatar_url
              );
        exit;
      exception when unique_violation then
        v_game_id := public.allocate_game_id(v_user.id);
      end;
    end loop;
  end loop;
end;
$$;

-- Backfill quiz_name where missing
update public.quiz_attempts a
   set quiz_name = q.title
  from public.quizzes q
 where q.id = a.quiz_id
   and a.quiz_name is null;

-- 4. Admin helper RPCs
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant  execute on function public.is_admin() to authenticated;

create or replace function public.admin_set_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if target_user_id = (select auth.uid()) then
    raise exception 'cannot change own role';
  end if;
  if new_role not in ('player', 'admin') then
    raise exception 'invalid role';
  end if;
  update public.profiles set role = new_role where id = target_user_id;
  if not found then
    raise exception 'user not found';
  end if;
end;
$$;

revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- 5. Row Level Security & Column Secrecy
alter table public.profiles      enable row level security;
alter table public.quizzes       enable row level security;
alter table public.questions     enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers  enable row level security;

revoke all on public.profiles from public, anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant  update (display_name, avatar_url) on public.profiles to authenticated;
grant select, insert on public.profiles to service_role;
grant update (display_name) on public.profiles to service_role;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Quizzes are viewable by everyone" on public.quizzes;
drop policy if exists "quizzes_public_select" on public.quizzes;
create policy "quizzes_public_select" on public.quizzes
  for select to anon
  using (is_published);

drop policy if exists "quizzes_select" on public.quizzes;
create policy "quizzes_select" on public.quizzes
  for select to authenticated
  using (is_published or creator_id = auth.uid() or public.is_admin());
grant select on public.quizzes to anon, authenticated;

drop policy if exists "quizzes_write" on public.quizzes;
create policy "quizzes_write" on public.quizzes
  for all to authenticated
  using (creator_id = auth.uid() or public.is_admin())
  with check (creator_id = auth.uid() or public.is_admin());

revoke select on public.questions from anon, authenticated;
grant select (id, quiz_id, question_text, options, order_index, points)
  on public.questions to authenticated;

drop policy if exists "questions_select" on public.questions;
create policy "questions_select" on public.questions
  for select to authenticated
  using (exists (
    select 1 from public.quizzes q
    where q.id = quiz_id
      and (q.is_published or q.creator_id = auth.uid() or public.is_admin())
  ));

drop policy if exists "questions_write" on public.questions;
create policy "questions_write" on public.questions
  for all to authenticated
  using (exists (
    select 1 from public.quizzes q
    where q.id = quiz_id and (q.creator_id = auth.uid() or public.is_admin())
  ))
  with check (exists (
    select 1 from public.quizzes q
    where q.id = quiz_id and (q.creator_id = auth.uid() or public.is_admin())
  ));

-- Public leaderboard data is exposed through its RPC, not raw attempt rows.
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;
revoke insert, update, delete on public.quiz_answers  from anon, authenticated;
revoke select on public.quiz_attempts from public, anon;
grant select on public.quiz_attempts to authenticated;

drop policy if exists "attempts_select" on public.quiz_attempts;
create policy "attempts_select" on public.quiz_attempts
  for select to authenticated using (true);

drop policy if exists "answers_select_own" on public.quiz_answers;
create policy "answers_select_own" on public.quiz_answers
  for select to authenticated
  using (exists (select 1 from public.quiz_attempts a
                 where a.id = attempt_id and a.user_id = auth.uid()));

-- 6. Leaderboard v3 RPC (best attempt per quiz + game_id + previous_rank)
drop function if exists public.leaderboard(text);

create function public.leaderboard(range text default 'all')
returns table (
  rank bigint,
  user_id uuid,
  username text,
  game_id text,
  avatar_url text,
  total_xp bigint,
  accuracy numeric,
  quizzes_taken bigint,
  previous_rank bigint
)
language sql stable security definer
set search_path = public
as $$
  with bounds as (
    select
      case range
        when 'today' then date_trunc('day', now())
        when 'week'  then now() - interval '7 days'
        else null
      end as cur_start,
      case range
        when 'today' then date_trunc('day', now()) - interval '1 day'
        when 'week'  then now() - interval '14 days'
        else null
      end as prev_start
  ),
  best as (
    select distinct on (a.user_id, a.quiz_id)
      a.user_id, a.quiz_id, a.xp, a.correct_count, a.total_questions, a.created_at
    from public.quiz_attempts a, bounds b
    where a.completed_at is not null
      and (b.cur_start is null or a.created_at >= b.cur_start)
    order by a.user_id, a.quiz_id, a.xp desc, a.created_at asc
  ),
  agg as (
    select
      user_id,
      sum(xp)::bigint as xp,
      sum(correct_count) as c,
      sum(total_questions) as t,
      count(*)::bigint as n,
      max(created_at) as last_at
    from best
    group by user_id
  ),
  ranked as (
    select
      dense_rank() over (
        order by
          agg.xp desc,
          case when agg.t > 0 then agg.c::numeric / agg.t else 0 end desc,
          agg.last_at asc
      ) as rnk,
      agg.*
    from agg
  ),
  best_prev as (
    select distinct on (a.user_id, a.quiz_id)
      a.user_id, a.quiz_id, a.xp, a.correct_count, a.total_questions, a.created_at
    from public.quiz_attempts a, bounds b
    where a.completed_at is not null
      and b.prev_start is not null
      and a.created_at >= b.prev_start
      and (b.cur_start is null or a.created_at < b.cur_start)
    order by a.user_id, a.quiz_id, a.xp desc, a.created_at asc
  ),
  agg_prev as (
    select
      user_id,
      sum(xp)::bigint as xp,
      sum(correct_count) as c,
      sum(total_questions) as t,
      max(created_at) as last_at
    from best_prev
    group by user_id
  ),
  ranked_prev as (
    select
      dense_rank() over (
        order by
          agg_prev.xp desc,
          case when agg_prev.t > 0 then agg_prev.c::numeric / agg_prev.t else 0 end desc,
          agg_prev.last_at asc
      ) as p_rnk,
      agg_prev.user_id
    from agg_prev
  )
  select
    r.rnk::bigint,
    p.id,
    p.display_name,
    p.game_id,
    p.avatar_url,
    r.xp,
    case when r.t > 0 then round(r.c::numeric / r.t * 100, 1) else 0 end,
    r.n,
    pr.p_rnk::bigint
  from ranked r
  join public.profiles p on p.id = r.user_id
  left join ranked_prev pr on pr.user_id = r.user_id
  order by r.rnk asc;
$$;

revoke execute on function public.leaderboard(text) from public;
grant execute on function public.leaderboard(text) to anon, authenticated;

-- 7. Drop legacy unused Wave-1 leaderboard objects if present
do $$
begin
  if to_regclass('public.attempts') is not null then
    execute $copy$
      insert into public.quiz_attempts (
        id, quiz_id, quiz_name, user_id, score, xp, total_questions, correct_count,
        completed_at, created_at
      )
      select a.id, a.quiz_id, coalesce(q.title, a.quiz_id), a.user_id,
             coalesce(a.score, 0),
             coalesce(a.xp_earned, a.score, 0),
             coalesce(a.total_questions, 0), coalesce(a.correct_count, 0),
             a.created_at, a.created_at
        from public.attempts a
        left join public.quizzes q on q.id = a.quiz_id
      on conflict (id) do nothing
    $copy$;
  end if;
end;
$$;

drop trigger if exists on_attempt_inserted on public.attempts;
drop function if exists public.handle_new_attempt();
drop function if exists public.get_leaderboard(text);
drop table if exists public.leaderboard_entries;
drop table if exists public.attempts;

-- 8. Enable Supabase Realtime on quiz_attempts for live leaderboard updates
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'quiz_attempts'
     ) then
    alter publication supabase_realtime add table public.quiz_attempts;
  end if;
end $$;

-- 9. Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
