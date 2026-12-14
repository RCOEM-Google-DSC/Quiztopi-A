-- Phase B: leaderboard() v3 -- adds game_id and a real previous_rank.
--
-- previous_rank powers the rank-delta arrows in the UI (it was always null).
-- The delta logic is ported from the retired supabase/leaderboard.sql draft:
-- ranks are computed over the previous window of the same size ('all' has no
-- previous window -> previous_rank stays null).
--
-- The scoring rules are unchanged (best attempt per quiz, dense_rank with
-- accuracy and finish-time tie-breaks). The frontend maps return columns by
-- name, so the added game_id column is additive-safe.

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
