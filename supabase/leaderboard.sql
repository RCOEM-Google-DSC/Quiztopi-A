create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles viewable by everyone"
  on public.profiles
  for select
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

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id text not null,
  score int not null default 0,
  xp int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

create policy "Attempts viewable by everyone"
  on public.quiz_attempts
  for select
  using (true);

create policy "Users can insert own attempts"
  on public.quiz_attempts
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create index if not exists idx_quiz_attempts_user_created on public.quiz_attempts (user_id, created_at desc);
create index if not exists idx_quiz_attempts_created on public.quiz_attempts (created_at desc);

create or replace function public.leaderboard(range text default 'all')
returns table (
  rank bigint,
  user_id uuid,
  username text,
  avatar_url text,
  total_xp bigint,
  accuracy numeric,
  quizzes_taken bigint,
  previous_rank bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cutoff timestamptz;
  v_prev_cutoff timestamptz;
  v_window interval;
begin
  if range = 'today' then
    v_window := interval '1 day';
  elsif range = 'week' then
    v_window := interval '7 days';
  else
    v_window := null;
  end if;

  if v_window is not null then
    v_cutoff := now() - v_window;
    v_prev_cutoff := now() - (v_window * 2);
  else
    v_cutoff := '-infinity'::timestamptz;
    v_prev_cutoff := '-infinity'::timestamptz;
  end if;

  return query
  with current_stats as (
    select
      p.id as u_id,
      p.username as u_name,
      p.avatar_url as u_avatar,
      coalesce(sum(qa.xp), 0)::bigint as cur_xp,
      case
        when count(qa.id) = 0 then 0::numeric
        else round(avg(qa.score)::numeric, 1)
      end as cur_accuracy,
      count(qa.id)::bigint as cur_quizzes
    from profiles p
    left join quiz_attempts qa on qa.user_id = p.id and qa.created_at >= v_cutoff
    group by p.id, p.username, p.avatar_url
  ),
  current_ranked as (
    select
      dense_rank() over (order by cs.cur_xp desc, cs.cur_accuracy desc, cs.u_id asc) as cur_rank,
      cs.u_id,
      cs.u_name,
      cs.u_avatar,
      cs.cur_xp,
      cs.cur_accuracy,
      cs.cur_quizzes
    from current_stats cs
  ),
  prev_stats as (
    select
      p.id as u_id,
      coalesce(sum(qa.xp), 0)::bigint as prev_xp,
      case
        when count(qa.id) = 0 then 0::numeric
        else round(avg(qa.score)::numeric, 1)
      end as prev_accuracy
    from profiles p
    left join quiz_attempts qa on qa.user_id = p.id
      and (v_window is null or (qa.created_at >= v_prev_cutoff and qa.created_at < v_cutoff))
    group by p.id
  ),
  prev_ranked as (
    select
      dense_rank() over (order by ps.prev_xp desc, ps.prev_accuracy desc, ps.u_id asc) as p_rank,
      ps.u_id
    from prev_stats ps
  )
  select
    cr.cur_rank::bigint,
    cr.u_id,
    cr.u_name,
    cr.u_avatar,
    cr.cur_xp,
    cr.cur_accuracy,
    cr.cur_quizzes,
    pr.p_rank::bigint
  from current_ranked cr
  left join prev_ranked pr on pr.u_id = cr.u_id
  order by cr.cur_rank asc;
end;
$$;
