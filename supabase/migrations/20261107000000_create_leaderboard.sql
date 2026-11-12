create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles
  for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

create table if not exists public.quizzes (
  id text primary key,
  title text not null,
  category text not null,
  difficulty text not null,
  xp_reward int not null default 100,
  created_at timestamptz not null default now()
);

alter table public.quizzes enable row level security;

create policy "Quizzes are viewable by everyone"
  on public.quizzes
  for select
  using (true);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  score int not null default 0,
  total_questions int not null default 0,
  correct_count int not null default 0,
  xp_earned int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.attempts enable row level security;

create policy "Users can view own attempts"
  on public.attempts
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own attempts"
  on public.attempts
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create table if not exists public.leaderboard_entries (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  total_xp int not null default 0,
  accuracy numeric(5,2) not null default 0.00,
  cartridges_completed int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.leaderboard_entries enable row level security;

create policy "Leaderboard entries are viewable by authenticated users"
  on public.leaderboard_entries
  for select
  to authenticated
  using (true);

create index if not exists idx_attempts_user_created on public.attempts (user_id, created_at desc);
create index if not exists idx_attempts_created on public.attempts (created_at desc);
create index if not exists idx_leaderboard_rank on public.leaderboard_entries (total_xp desc, accuracy desc, updated_at asc);

create or replace function public.handle_new_attempt()
returns trigger
language plpgsql
security definer
as $$
declare
  v_total_xp int;
  v_total_questions int;
  v_correct_count int;
  v_cartridges int;
  v_accuracy numeric(5,2);
begin
  select
    coalesce(sum(xp_earned), 0),
    coalesce(sum(total_questions), 0),
    coalesce(sum(correct_count), 0),
    count(distinct quiz_id)
  into
    v_total_xp,
    v_total_questions,
    v_correct_count,
    v_cartridges
  from public.attempts
  where user_id = new.user_id;

  if v_total_questions > 0 then
    v_accuracy := round((v_correct_count::numeric / v_total_questions::numeric) * 100, 2);
  else
    v_accuracy := 0.00;
  end if;

  insert into public.leaderboard_entries (user_id, total_xp, accuracy, cartridges_completed, updated_at)
  values (new.user_id, v_total_xp, v_accuracy, v_cartridges, now())
  on conflict (user_id) do update set
    total_xp = excluded.total_xp,
    accuracy = excluded.accuracy,
    cartridges_completed = excluded.cartridges_completed,
    updated_at = excluded.updated_at;

  return new;
end;
$$;

drop trigger if exists on_attempt_inserted on public.attempts;
create trigger on_attempt_inserted
  after insert on public.attempts
  for each row
  execute function public.handle_new_attempt();

create or replace function public.get_leaderboard(period text default 'all')
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_xp int,
  accuracy numeric,
  cartridges_completed int,
  updated_at timestamptz,
  rank bigint
)
language plpgsql
security definer
as $$
begin
  if period = 'today' then
    return query
    with period_attempts as (
      select
        a.user_id,
        coalesce(sum(a.xp_earned), 0)::int as p_xp,
        coalesce(sum(a.total_questions), 0)::int as p_total_q,
        coalesce(sum(a.correct_count), 0)::int as p_correct,
        count(distinct a.quiz_id)::int as p_cartridges,
        max(a.created_at) as p_updated_at
      from public.attempts a
      where a.created_at >= date_trunc('day', now())
      group by a.user_id
    )
    select
      p.id as user_id,
      p.display_name,
      p.avatar_url,
      pa.p_xp as total_xp,
      case
        when pa.p_total_q > 0 then round((pa.p_correct::numeric / pa.p_total_q::numeric) * 100, 2)
        else 0.00
      end as accuracy,
      pa.p_cartridges as cartridges_completed,
      pa.p_updated_at as updated_at,
      dense_rank() over (
        order by pa.p_xp desc,
        case when pa.p_total_q > 0 then (pa.p_correct::numeric / pa.p_total_q::numeric) else 0 end desc,
        pa.p_updated_at asc
      ) as rank
    from period_attempts pa
    join public.profiles p on p.id = pa.user_id
    order by rank asc;

  elsif period = 'week' then
    return query
    with period_attempts as (
      select
        a.user_id,
        coalesce(sum(a.xp_earned), 0)::int as p_xp,
        coalesce(sum(a.total_questions), 0)::int as p_total_q,
        coalesce(sum(a.correct_count), 0)::int as p_correct,
        count(distinct a.quiz_id)::int as p_cartridges,
        max(a.created_at) as p_updated_at
      from public.attempts a
      where a.created_at >= date_trunc('week', now())
      group by a.user_id
    )
    select
      p.id as user_id,
      p.display_name,
      p.avatar_url,
      pa.p_xp as total_xp,
      case
        when pa.p_total_q > 0 then round((pa.p_correct::numeric / pa.p_total_q::numeric) * 100, 2)
        else 0.00
      end as accuracy,
      pa.p_cartridges as cartridges_completed,
      pa.p_updated_at as updated_at,
      dense_rank() over (
        order by pa.p_xp desc,
        case when pa.p_total_q > 0 then (pa.p_correct::numeric / pa.p_total_q::numeric) else 0 end desc,
        pa.p_updated_at asc
      ) as rank
    from period_attempts pa
    join public.profiles p on p.id = pa.user_id
    order by rank asc;

  else
    return query
    select
      p.id as user_id,
      p.display_name,
      p.avatar_url,
      le.total_xp,
      le.accuracy,
      le.cartridges_completed,
      le.updated_at,
      dense_rank() over (
        order by le.total_xp desc, le.accuracy desc, le.updated_at asc
      ) as rank
    from public.leaderboard_entries le
    join public.profiles p on p.id = le.user_id
    order by rank asc;
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'leaderboard_entries'
  ) then
    alter publication supabase_realtime add table public.leaderboard_entries;
  end if;
exception
  when undefined_object then
    null;
end;
$$;
