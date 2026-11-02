-- Game functions used by the server engine (src/lib/game/engine.ts).
-- start_attempt, serve_current_question, get_grading_context and apply_answer are callable ONLY by
-- service_role (our Next.js server). Players can't call them, so they can't fake answers, scores or hearts.
-- All time maths uses the database clock (now()), so the two EC2 instances' clocks never matter.
-- Errors are raised as P0001 with a short code the app maps to a friendly message:
--   not_found, not_owner, attempt_closed, stale_attempt, wrong_question, not_served.
-- Postgres arrays start at 1, so the current question is question_ids[current_index + 1].

-- ---------------------------------------------------------------------------
-- start_attempt: abandons the player's previous active attempt and creates a new one.
-- ---------------------------------------------------------------------------
create function public.start_attempt(
  p_user_id uuid,
  p_quiz_id uuid,
  p_mode text,
  p_shuffle boolean,
  p_max_lives int,
  p_rules jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  ids uuid[];
  new_id uuid;
begin
  if not exists (select 1 from public.quizzes where id = p_quiz_id and status = 'published') then
    raise exception 'not_found';
  end if;

  select array_agg(id order by (case when p_shuffle then random() else position::float8 end))
    into ids
    from public.questions
    where quiz_id = p_quiz_id;
  if ids is null then
    raise exception 'not_found';
  end if;

  update public.attempts
    set status = 'abandoned', finished_at = now()
    where user_id = p_user_id and status = 'in_progress';

  insert into public.attempts (user_id, quiz_id, mode, question_ids, lives_remaining, max_lives, rules)
  values (p_user_id, p_quiz_id, p_mode, ids, p_max_lives, p_max_lives, p_rules)
  returning id into new_id;

  return new_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- serve_current_question: stamps the start time the FIRST time a question is handed out
-- (so refreshing never resets the clock) and returns the public question data.
-- ---------------------------------------------------------------------------
create function public.serve_current_question(p_attempt_id uuid, p_user_id uuid)
returns table (
  status text,
  mode text,
  rules jsonb,
  quiz_id uuid,
  quiz_title text,
  difficulty text,
  total int,
  current_index int,
  score int,
  lives_remaining int,
  max_lives int,
  question_id uuid,
  prompt text,
  options jsonb,
  question_time_limit_sec int,
  quiz_default_time_limit_sec int,
  elapsed_ms int
)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  a public.attempts;
begin
  select * into a from public.attempts where id = p_attempt_id for update;
  if not found then
    raise exception 'not_found';
  end if;
  if a.user_id <> p_user_id then
    raise exception 'not_owner';
  end if;

  if a.status = 'in_progress' and a.current_question_started_at is null then
    update public.attempts
      set current_question_started_at = now()
      where id = a.id
      returning * into a;
  end if;

  return query
    select
      a.status,
      a.mode,
      a.rules,
      q.id,
      q.title,
      q.difficulty,
      cardinality(a.question_ids),
      a.current_index,
      a.score,
      a.lives_remaining,
      a.max_lives,
      qn.id,
      qn.prompt,
      qn.options,
      qn.time_limit_sec,
      q.default_time_limit_sec,
      case
        when a.status = 'in_progress'
          then (extract(epoch from (now() - a.current_question_started_at)) * 1000)::int
      end
    from public.quizzes q
    left join public.questions qn
      on a.status = 'in_progress' and qn.id = a.question_ids[a.current_index + 1]
    where q.id = a.quiz_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- get_grading_context: everything needed to grade the current answer, in one call.
-- ---------------------------------------------------------------------------
create function public.get_grading_context(p_attempt_id uuid, p_user_id uuid)
returns table (
  status text,
  rules jsonb,
  difficulty text,
  total int,
  current_index int,
  question_id uuid,
  elapsed_ms int,
  question_time_limit_sec int,
  quiz_default_time_limit_sec int,
  lives_remaining int,
  score int,
  correct_option_id text
)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  a public.attempts;
begin
  select * into a from public.attempts where id = p_attempt_id;
  if not found then
    raise exception 'not_found';
  end if;
  if a.user_id <> p_user_id then
    raise exception 'not_owner';
  end if;
  if a.status <> 'in_progress' then
    raise exception 'attempt_closed';
  end if;
  if a.current_question_started_at is null then
    raise exception 'not_served';
  end if;

  return query
    select
      a.status,
      a.rules,
      q.difficulty,
      cardinality(a.question_ids),
      a.current_index,
      qn.id,
      (extract(epoch from (now() - a.current_question_started_at)) * 1000)::int,
      qn.time_limit_sec,
      q.default_time_limit_sec,
      a.lives_remaining,
      a.score,
      qa.correct_option_id
    from public.quizzes q
    join public.questions qn on qn.id = a.question_ids[a.current_index + 1]
    join public.question_answers qa on qa.question_id = qn.id
    where q.id = a.quiz_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- apply_answer: the ONE atomic write for an answer. The row lock + expected index + the
-- (attempt_id, question_id) primary key make a double submit fail safely with stale_attempt.
-- ---------------------------------------------------------------------------
create function public.apply_answer(
  p_attempt_id uuid,
  p_expected_index int,
  p_question_id uuid,
  p_selected_option text,
  p_is_correct boolean,
  p_timed_out boolean,
  p_points int,
  p_time_taken_ms int,
  p_lives_after int,
  p_next_status text
)
returns table (status text, score int, lives_remaining int, current_index int)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  a            public.attempts;
  answer_key   public.question_answers;
  final_status text := p_next_status;
  new_score    int;
begin
  if p_next_status not in ('in_progress', 'finished', 'died') then
    raise exception 'invalid_status';
  end if;

  select * into a from public.attempts where id = p_attempt_id for update;
  if not found then
    raise exception 'not_found';
  end if;
  if a.status <> 'in_progress' then
    raise exception 'attempt_closed';
  end if;
  if a.current_index <> p_expected_index then
    raise exception 'stale_attempt';
  end if;
  if a.question_ids[a.current_index + 1] is distinct from p_question_id then
    raise exception 'wrong_question';
  end if;

  select * into answer_key from public.question_answers where question_id = p_question_id;
  if not found then
    raise exception 'not_found';
  end if;

  insert into public.attempt_answers (
    attempt_id, question_id, question_index, selected_option_id, correct_option_id, explanation,
    is_correct, timed_out, points_awarded, time_taken_ms
  ) values (
    a.id, p_question_id, a.current_index, p_selected_option, answer_key.correct_option_id,
    answer_key.explanation, p_is_correct, p_timed_out, greatest(p_points, 0), greatest(p_time_taken_ms, 0)
  );

  new_score := a.score + greatest(p_points, 0);
  -- Safety net: answering the last question always ends the attempt.
  if final_status = 'in_progress' and a.current_index + 1 >= cardinality(a.question_ids) then
    final_status := 'finished';
  end if;
  if final_status = 'died' and coalesce((a.rules ->> 'keepPointsOnDeath')::boolean, true) = false then
    new_score := 0;
  end if;

  update public.attempts
    set score = new_score,
        correct_count = correct_count + (case when p_is_correct then 1 else 0 end),
        lives_remaining = p_lives_after,
        current_index = current_index + 1,
        current_question_started_at = null,
        status = final_status,
        finished_at = case when final_status <> 'in_progress' then now() end
    where id = a.id;

  return query select final_status, new_score, p_lives_after, a.current_index + 1;
end;
$$;

-- ---------------------------------------------------------------------------
-- on_attempt_finished: updates the per-quiz board (best score only) and the global stats.
-- The author is left off their own quiz's board, and only OFFICIAL quizzes feed the global total,
-- so nobody can farm points by building easy quizzes.
-- ---------------------------------------------------------------------------
create function public.on_attempt_finished()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  quiz          public.quizzes;
  player        public.profiles;
  previous_best int;
  improvement   int := 0;
begin
  select * into quiz from public.quizzes where id = new.quiz_id;
  select * into player from public.profiles where id = new.user_id;

  if quiz.created_by is distinct from new.user_id then
    select best_score into previous_best
      from public.leaderboard_entries
      where quiz_id = new.quiz_id and mode = new.mode and user_id = new.user_id
      for update;

    if new.score > coalesce(previous_best, 0) then
      improvement := new.score - coalesce(previous_best, 0);
      insert into public.leaderboard_entries (
        quiz_id, mode, user_id, best_score, best_attempt_id, achieved_at,
        game_id, display_name, skin_id, skin_seed
      ) values (
        new.quiz_id, new.mode, new.user_id, new.score, new.id, now(),
        player.game_id, player.display_name, player.skin_id, player.skin_seed
      )
      on conflict (quiz_id, mode, user_id) do update
        set best_score = excluded.best_score,
            best_attempt_id = excluded.best_attempt_id,
            achieved_at = excluded.achieved_at;
    end if;
  end if;

  update public.player_stats
    set attempts_played = attempts_played + 1,
        quizzes_completed = quizzes_completed + (case when new.status = 'finished' then 1 else 0 end),
        hard_deaths = hard_deaths + (case when new.status = 'died' then 1 else 0 end),
        total_points = total_points + (case when quiz.is_official then improvement else 0 end),
        updated_at = case when quiz.is_official and improvement > 0 then now() else updated_at end
    where user_id = new.user_id;

  return null;
end;
$$;

create trigger attempts_on_finished
  after update of status on public.attempts
  for each row
  when (old.status = 'in_progress' and new.status in ('finished', 'died'))
  execute function public.on_attempt_finished();

-- ---------------------------------------------------------------------------
-- Only our server may call the game functions.
-- ---------------------------------------------------------------------------
revoke execute on function public.start_attempt(uuid, uuid, text, boolean, int, jsonb) from public, anon, authenticated;
revoke execute on function public.serve_current_question(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.get_grading_context(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.apply_answer(uuid, int, uuid, text, boolean, boolean, int, int, int, text) from public, anon, authenticated;
revoke execute on function public.on_attempt_finished() from public, anon, authenticated;

grant execute on function public.start_attempt(uuid, uuid, text, boolean, int, jsonb) to service_role;
grant execute on function public.serve_current_question(uuid, uuid) to service_role;
grant execute on function public.get_grading_context(uuid, uuid) to service_role;
grant execute on function public.apply_answer(uuid, int, uuid, text, boolean, boolean, int, int, int, text) to service_role;
