-- Quiz Builder: one atomic save, and the database-level publishing rules.

-- ---------------------------------------------------------------------------
-- save_quiz: saves quiz fields, questions and answer keys in ONE transaction.
-- security invoker, so RLS applies: only the quiz author (or an admin) can save.
-- p_payload = QuizDraftInput in snake_case:
--   { title, description, category_id, difficulty, cover, default_time_limit_sec,
--     questions: [{ id?, prompt, options, correct_option_id, time_limit_sec, explanation }] }
-- Questions without an id are new; existing questions missing from the payload are deleted
-- (a played question can't be deleted: the attempt_answers foreign key blocks it with 23503).
-- ---------------------------------------------------------------------------
create function public.save_quiz(p_quiz_id uuid, p_payload jsonb)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  question   jsonb;
  idx        int;
  qid        uuid;
  keep_ids   uuid[];
  saved_at   timestamptz;
begin
  update public.quizzes
    set title = p_payload ->> 'title',
        description = coalesce(p_payload ->> 'description', ''),
        category_id = p_payload ->> 'category_id',
        difficulty = p_payload ->> 'difficulty',
        cover = coalesce(p_payload ->> 'cover', 'grass'),
        default_time_limit_sec = (p_payload ->> 'default_time_limit_sec')::int
    where id = p_quiz_id;
  if not found then
    raise exception 'not_found';
  end if;

  select coalesce(array_agg((e ->> 'id')::uuid) filter (where e ->> 'id' is not null), '{}')
    into keep_ids
    from jsonb_array_elements(coalesce(p_payload -> 'questions', '[]'::jsonb)) as e;

  delete from public.questions
    where quiz_id = p_quiz_id and not (id = any (keep_ids));

  -- Move existing rows out of the way so re-numbering can't hit the (quiz_id, position) unique key.
  update public.questions set position = position + 1000 where quiz_id = p_quiz_id;

  for question, idx in
    select e.value, (e.ordinality - 1)::int
    from jsonb_array_elements(coalesce(p_payload -> 'questions', '[]'::jsonb))
      with ordinality as e (value, ordinality)
  loop
    qid := null;
    if question ->> 'id' is not null then
      update public.questions
        set position = idx,
            prompt = question ->> 'prompt',
            options = question -> 'options',
            time_limit_sec = (question ->> 'time_limit_sec')::int
        where id = (question ->> 'id')::uuid and quiz_id = p_quiz_id
        returning id into qid;
      if qid is null then
        raise exception 'not_found';
      end if;
    else
      insert into public.questions (quiz_id, position, prompt, options, time_limit_sec)
      values (p_quiz_id, idx, question ->> 'prompt', question -> 'options',
              (question ->> 'time_limit_sec')::int)
      returning id into qid;
    end if;

    insert into public.question_answers (question_id, correct_option_id, explanation)
    values (qid, question ->> 'correct_option_id', nullif(question ->> 'explanation', ''))
    on conflict (question_id) do update
      set correct_option_id = excluded.correct_option_id,
          explanation = excluded.explanation;
  end loop;

  select updated_at into saved_at from public.quizzes where id = p_quiz_id;
  return saved_at;
end;
$$;
revoke execute on function public.save_quiz(uuid, jsonb) from public, anon;
grant execute on function public.save_quiz(uuid, jsonb) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- enforce_publish_rules: a quiz can only become published when it is complete.
-- Needed because authors have a column grant on `status`: without this trigger anyone could
-- publish a broken quiz through the REST API and skip the server action's checks.
-- ---------------------------------------------------------------------------
create function public.enforce_publish_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  question_total int;
  broken         int;
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    select count(*) into question_total from public.questions where quiz_id = new.id;

    select count(*) into broken
      from public.questions qn
      left join public.question_answers qa on qa.question_id = qn.id
      where qn.quiz_id = new.id
        and (
          qa.question_id is null
          or not exists (
            select 1 from jsonb_array_elements(qn.options) as o
            where o ->> 'id' = qa.correct_option_id
          )
        );

    if question_total < 3 or question_total > 50 or broken > 0 then
      raise exception 'not_publishable';
    end if;
    if new.published_at is null then
      new.published_at := now();
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.enforce_publish_rules() from public, anon, authenticated;

create trigger quizzes_enforce_publish_rules
  before insert or update of status on public.quizzes
  for each row execute function public.enforce_publish_rules();
