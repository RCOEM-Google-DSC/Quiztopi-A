-- pgTAP: answers never leak to players, and players can't write game data.
-- Run with: npm run db:test
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- Two users: an author and a player (the sign-up trigger creates their profiles).
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000000a1', 'author@test.dev', '{"display_name":"Author"}'),
  ('00000000-0000-4000-8000-0000000000b2', 'player@test.dev', '{"display_name":"Player"}');

-- A published quiz by the author with 3 questions (set up as the database owner).
insert into public.quizzes (id, slug, title, category_id, difficulty, created_by)
values ('00000000-0000-4000-8000-00000000c001', 'rls-test-quiz', 'RLS test quiz', 'mobs', 'easy',
        '00000000-0000-4000-8000-0000000000a1');
insert into public.questions (id, quiz_id, position, prompt, options) values
  ('00000000-0000-4000-8000-00000000d001', '00000000-0000-4000-8000-00000000c001', 0, 'Q1',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"}]'),
  ('00000000-0000-4000-8000-00000000d002', '00000000-0000-4000-8000-00000000c001', 1, 'Q2',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"}]'),
  ('00000000-0000-4000-8000-00000000d003', '00000000-0000-4000-8000-00000000c001', 2, 'Q3',
   '[{"id":"a","text":"A"},{"id":"b","text":"B"}]');
insert into public.question_answers (question_id, correct_option_id) values
  ('00000000-0000-4000-8000-00000000d001', 'a'),
  ('00000000-0000-4000-8000-00000000d002', 'b'),
  ('00000000-0000-4000-8000-00000000d003', 'a');
update public.quizzes set status = 'published' where id = '00000000-0000-4000-8000-00000000c001';

-- ---------- As the PLAYER ----------
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}';

select is((select count(*) from public.quizzes where id = '00000000-0000-4000-8000-00000000c001')::int, 1, 'player sees the published quiz');
select is((select count(*) from public.question_answers qa join public.questions qn on qn.id = qa.question_id where qn.quiz_id = '00000000-0000-4000-8000-00000000c001')::int, 0, 'player cannot read the answer key');
select is((select count(*) from public.questions where quiz_id = '00000000-0000-4000-8000-00000000c001')::int, 0, 'player cannot list questions in advance');
select throws_ok(
  $$ select public.apply_answer('00000000-0000-4000-8000-00000000c001', 0, '00000000-0000-4000-8000-00000000d001', 'a', true, false, 999, 0, null, 'finished') $$,
  '42501', null, 'player cannot call apply_answer');
select throws_ok(
  $$ select public.start_attempt('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-00000000c001', 'normal', false, null, '{}') $$,
  '42501', null, 'player cannot call start_attempt');
select throws_ok(
  $$ insert into public.attempts (user_id, quiz_id, mode, question_ids, rules) values ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-00000000c001', 'normal', '{00000000-0000-4000-8000-00000000d001}', '{}') $$,
  '42501', null, 'player cannot insert attempts directly');
select throws_ok(
  $$ update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-0000000000b2' $$,
  '42501', null, 'player cannot make themselves admin');
select throws_ok(
  $$ update public.player_stats set total_points = 99999 $$,
  '42501', null, 'player cannot change their points');

-- ---------- As the AUTHOR ----------
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}';
select is((select count(*) from public.question_answers qa join public.questions qn on qn.id = qa.question_id where qn.quiz_id = '00000000-0000-4000-8000-00000000c001')::int, 3, 'author can read their own answer key');

-- ---------- Results reveal answers only after the attempt ends ----------
reset role;
insert into public.attempts (id, user_id, quiz_id, mode, status, question_ids, current_index, rules)
values ('00000000-0000-4000-8000-00000000e001', '00000000-0000-4000-8000-0000000000b2',
        '00000000-0000-4000-8000-00000000c001', 'normal', 'in_progress',
        '{00000000-0000-4000-8000-00000000d001,00000000-0000-4000-8000-00000000d002,00000000-0000-4000-8000-00000000d003}',
        1, '{"lives":null,"pointsMultiplier":1,"timer":"optional","keepPointsOnDeath":true,"allowedBoosters":[]}');
insert into public.attempt_answers (attempt_id, question_id, question_index, selected_option_id, correct_option_id, is_correct)
values ('00000000-0000-4000-8000-00000000e001', '00000000-0000-4000-8000-00000000d001', 0, 'a', 'a', true);

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}';
select is((select count(*) from public.attempt_answers)::int, 0, 'no graded answers while the attempt is in progress');

reset role;
update public.attempts set status = 'abandoned' where id = '00000000-0000-4000-8000-00000000e001';

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}';
select is((select count(*) from public.attempt_answers)::int, 1, 'graded answers are visible once the attempt ended');
select is((select count(*) from public.questions where quiz_id = '00000000-0000-4000-8000-00000000c001')::int, 1, 'only the answered question becomes readable');
select is((select count(*) from public.question_answers qa join public.questions qn on qn.id = qa.question_id where qn.quiz_id = '00000000-0000-4000-8000-00000000c001')::int, 0, 'the answer key itself stays hidden');

select * from finish();
rollback;
