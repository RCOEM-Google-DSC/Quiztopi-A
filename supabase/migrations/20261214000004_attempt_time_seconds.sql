-- 20261214000004: store the completion time the quiz runner already sends.
--
-- The frontend has always sent `timeTakenSeconds` to POST /api/quizzes/[id]/submit;
-- the backend dropped it silently. This keeps it on the attempt row for analytics.
--
-- ANTI-CHEAT NOTE: the value is client-reported, so it is informational only.
-- It must never be used for scoring or XP.

alter table public.quiz_attempts
  add column if not exists time_taken_seconds integer;

alter table public.quiz_attempts
  add constraint quiz_attempts_time_taken_seconds_check
  check (time_taken_seconds is null or (time_taken_seconds >= 0 and time_taken_seconds <= 86400));

comment on column public.quiz_attempts.time_taken_seconds is
  'Client-reported time in seconds (0-86400). Analytics only; never trusted for scoring.';
