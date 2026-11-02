-- pgTAP: the game functions and the leaderboard trigger.
-- Runs as the database owner (like our server's service_role).
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000000f1', 'gamer@test.dev', '{"display_name":"Gamer"}');

-- An OFFICIAL library quiz (no author) with 3 questions, answers b, a, b.
insert into public.quizzes (id, slug, title, category_id, difficulty, is_official, created_by)
values ('00000000-0000-4000-8000-00000000c101', 'game-test-quiz', 'Game test quiz', 'mobs', 'easy', true, null);
insert into public.questions (id, quiz_id, position, prompt, options) values
  ('00000000-0000-4000-8000-00000000d101', '00000000-0000-4000-8000-00000000c101', 0, 'Q1', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]'),
  ('00000000-0000-4000-8000-00000000d102', '00000000-0000-4000-8000-00000000c101', 1, 'Q2', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]'),
  ('00000000-0000-4000-8000-00000000d103', '00000000-0000-4000-8000-00000000c101', 2, 'Q3', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]');
insert into public.question_answers (question_id, correct_option_id) values
  ('00000000-0000-4000-8000-00000000d101', 'b'),
  ('00000000-0000-4000-8000-00000000d102', 'a'),
  ('00000000-0000-4000-8000-00000000d103', 'b');

update public.quizzes set status = 'published' where id = '00000000-0000-4000-8000-00000000c101';
select is((select question_count from public.quizzes where id = '00000000-0000-4000-8000-00000000c101'), 3, 'question_count trigger counts questions');

-- ---------- Hard mode: 3 hearts, die after 3 wrong answers ----------
create temporary table t (attempt_id uuid);
insert into t select public.start_attempt('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000c101',
  'hard', false, 3, '{"lives":3,"pointsMultiplier":2,"timer":"required","keepPointsOnDeath":true,"allowedBoosters":[]}');

select is((select status from public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1')),
  'in_progress', 'serve_current_question returns the active attempt');
select isnt((select current_question_started_at from public.attempts where id = (select attempt_id from t)), null,
  'serving a question stamps its start time');
select is((select correct_option_id from public.get_grading_context((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1')),
  'b', 'grading context returns the answer key to the server');
select throws_ok(
  $$ select * from public.get_grading_context((select attempt_id from t), '00000000-0000-4000-8000-0000000000aa') $$,
  'not_owner', 'another user cannot grade this attempt');

select is((select lives_remaining from public.apply_answer((select attempt_id from t), 0, '00000000-0000-4000-8000-00000000d101', 'a', false, false, 0, 1000, 2, 'in_progress')),
  2, 'a wrong answer is recorded with one heart lost');
select throws_ok(
  $$ select * from public.apply_answer((select attempt_id from t), 0, '00000000-0000-4000-8000-00000000d101', 'b', true, false, 20, 1000, 2, 'in_progress') $$,
  'stale_attempt', 'a double submit for the same question is rejected');

select public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1');
select * from public.apply_answer((select attempt_id from t), 1, '00000000-0000-4000-8000-00000000d102', 'b', false, false, 0, 1000, 1, 'in_progress');
select public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1');
select is((select status from public.apply_answer((select attempt_id from t), 2, '00000000-0000-4000-8000-00000000d103', 'a', false, false, 0, 1000, 0, 'died')),
  'died', 'losing the last heart ends the attempt as died');
select is((select hard_deaths from public.player_stats where user_id = '00000000-0000-4000-8000-0000000000f1'), 1,
  'the death is counted in player stats');
select is((select count(*) from public.leaderboard_entries where user_id = '00000000-0000-4000-8000-0000000000f1')::int, 0,
  'a zero score does not create a leaderboard row');

-- ---------- Normal mode: 3 correct answers = 30 points ----------
delete from t;
insert into t select public.start_attempt('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000c101',
  'normal', false, null, '{"lives":null,"pointsMultiplier":1,"timer":"optional","keepPointsOnDeath":true,"allowedBoosters":[]}');
select public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1');
select * from public.apply_answer((select attempt_id from t), 0, '00000000-0000-4000-8000-00000000d101', 'b', true, false, 10, 500, null, 'in_progress');
select public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1');
select * from public.apply_answer((select attempt_id from t), 1, '00000000-0000-4000-8000-00000000d102', 'a', true, false, 10, 500, null, 'in_progress');
select public.serve_current_question((select attempt_id from t), '00000000-0000-4000-8000-0000000000f1');
select is((select status from public.apply_answer((select attempt_id from t), 2, '00000000-0000-4000-8000-00000000d103', 'b', true, false, 10, 500, null, 'in_progress')),
  'finished', 'answering the last question finishes the attempt');

select is((select best_score from public.leaderboard_entries where user_id = '00000000-0000-4000-8000-0000000000f1' and mode = 'normal'),
  30, 'the finished attempt is on the per-quiz board');
select is((select total_points from public.player_stats where user_id = '00000000-0000-4000-8000-0000000000f1'),
  30, 'official quiz points count towards the global total');

-- A worse replay changes nothing.
delete from t;
insert into t select public.start_attempt('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-00000000c101',
  'normal', false, null, '{"lives":null,"pointsMultiplier":1,"timer":"optional","keepPointsOnDeath":true,"allowedBoosters":[]}');
update public.attempts set status = 'finished', score = 10, finished_at = now() where id = (select attempt_id from t);
select is((select total_points from public.player_stats where user_id = '00000000-0000-4000-8000-0000000000f1'),
  30, 'a lower score does not change the best or the total');

select * from finish();
rollback;
