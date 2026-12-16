-- Add quiz_name to quiz_attempts so attempts display the readable quiz title directly.

alter table public.quiz_attempts
  add column if not exists quiz_name text;

update public.quiz_attempts a
   set quiz_name = q.title
  from public.quizzes q
 where q.id = a.quiz_id
   and a.quiz_name is null;
