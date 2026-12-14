-- Phase A: anti-cheat + answer secrecy.
--
-- 1) Only the server (service role) may write score rows.
--    The app never inserts attempts/answers from the browser (verified),
--    and the leaderboard reads stay open (scores are public by design).
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;
revoke insert, update, delete on public.quiz_answers  from anon, authenticated;

-- 2) Hide the correct answers at the database layer.
--    The API already omits correct_option_id, but PostgREST would still
--    expose it through the questions table: column-level privileges fix that.
revoke select on public.questions from anon, authenticated;
grant select (id, quiz_id, question_text, options, order_index, points)
  on public.questions to authenticated;

-- 3) Tighten helper exposure (scores RPC stays callable by anon: public board).
revoke execute on function public.is_admin() from public, anon;
grant  execute on function public.is_admin() to authenticated;
revoke execute on function public.leaderboard(text) from public;
grant  execute on function public.leaderboard(text) to anon, authenticated;
