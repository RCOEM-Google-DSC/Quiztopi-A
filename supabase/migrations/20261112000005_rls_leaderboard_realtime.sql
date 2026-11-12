-- RLS policies, leaderboard function and Realtime for the live leaderboard.
 
alter table public.profiles add column if not exists avatar_url text;
 
-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;
 
alter table public.profiles      enable row level security;
alter table public.quizzes       enable row level security;
alter table public.questions     enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers  enable row level security;
 
-- Remove the older "everyone can see every quiz" policy (it would override ours)
drop policy if exists "Quizzes are viewable by everyone" on public.quizzes;
 
-- profiles: users may change only display_name / avatar_url (never their role)
revoke update on public.profiles from authenticated;
grant  update (display_name, avatar_url) on public.profiles to authenticated;
 
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);
 
-- quizzes
drop policy if exists "quizzes_select" on public.quizzes;
create policy "quizzes_select" on public.quizzes
  for select to authenticated
  using (is_published or creator_id = auth.uid() or public.is_admin());
 
drop policy if exists "quizzes_write" on public.quizzes;
create policy "quizzes_write" on public.quizzes
  for all to authenticated
  using (creator_id = auth.uid() or public.is_admin())
  with check (creator_id = auth.uid() or public.is_admin());
 
-- questions follow their quiz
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
 
-- attempts: scores are public (Realtime needs SELECT to push other users' rows)
drop policy if exists "attempts_select" on public.quiz_attempts;
create policy "attempts_select" on public.quiz_attempts
  for select to authenticated using (true);
 
drop policy if exists "attempts_insert_own" on public.quiz_attempts;
create policy "attempts_insert_own" on public.quiz_attempts
  for insert to authenticated with check (auth.uid() = user_id);
 
-- answers: only the owner of the attempt
drop policy if exists "answers_select_own" on public.quiz_answers;
create policy "answers_select_own" on public.quiz_answers
  for select to authenticated
  using (exists (select 1 from public.quiz_attempts a
                 where a.id = attempt_id and a.user_id = auth.uid()));
 
drop policy if exists "answers_insert_own" on public.quiz_answers;
create policy "answers_insert_own" on public.quiz_answers
  for insert to authenticated
  with check (exists (select 1 from public.quiz_attempts a
                      where a.id = attempt_id and a.user_id = auth.uid()));
 
-- leaderboard(range): same name/columns the frontend (lib/leaderboard.ts) expects.
-- Counts each user's BEST attempt per quiz so retakes can't farm points.
create or replace function public.leaderboard(range text default 'all')
returns table (
  rank bigint, user_id uuid, username text, avatar_url text,
  total_xp bigint, accuracy numeric, quizzes_taken bigint, previous_rank bigint
)
language sql stable security definer
set search_path = public
as $$
  with best as (
    select distinct on (a.user_id, a.quiz_id)
      a.user_id, a.quiz_id, a.xp, a.correct_count, a.total_questions, a.created_at
    from public.quiz_attempts a
    where a.completed_at is not null
      and case range
            when 'today' then a.created_at >= date_trunc('day', now())
            when 'week'  then a.created_at >= now() - interval '7 days'
            else true
          end
    order by a.user_id, a.quiz_id, a.xp desc, a.created_at asc
  ),
  agg as (
    select user_id,
           sum(xp)::bigint              as xp,
           sum(correct_count)           as c,
           sum(total_questions)         as t,
           count(*)::bigint             as n,
           max(created_at)              as last_at
    from best
    group by user_id
  )
  select
    dense_rank() over (
      order by agg.xp desc,
               case when agg.t > 0 then agg.c::numeric / agg.t else 0 end desc,
               agg.last_at asc
    )::bigint,
    p.id,
    p.display_name,
    p.avatar_url,
    agg.xp,
    case when agg.t > 0 then round(agg.c::numeric / agg.t * 100, 1) else 0 end,
    agg.n,
    null::bigint
  from agg
  join public.profiles p on p.id = agg.user_id
  order by 1;
$$;
 
grant execute on function public.leaderboard(text) to authenticated;
 
-- Realtime: push new attempts to the leaderboard page
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime'
                       and schemaname = 'public' and tablename = 'quiz_attempts') then
    alter publication supabase_realtime add table public.quiz_attempts;
  end if;
end $$;
 
