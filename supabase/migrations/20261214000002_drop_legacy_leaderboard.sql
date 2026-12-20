-- Phase B: drop the dead Wave-1 leaderboard system.
--
-- Wave-1 (attempts + leaderboard_entries + on_attempt_inserted trigger +
-- get_leaderboard()) is not read or written anywhere in the application
-- (verified). The live system is quiz_attempts + quiz_answers + the
-- leaderboard(range) RPC. seed.sql no longer feeds these tables.

do $$
begin
  if to_regclass('public.attempts') is not null then
    execute $copy$
      insert into public.quiz_attempts (
        id, quiz_id, user_id, score, xp, total_questions, correct_count,
        completed_at, created_at
      )
      select a.id, a.quiz_id, a.user_id, coalesce(a.score, 0),
             coalesce(a.xp_earned, a.score, 0),
             coalesce(a.total_questions, 0), coalesce(a.correct_count, 0),
             a.created_at, a.created_at
        from public.attempts a
      on conflict (id) do nothing
    $copy$;
  end if;
end;
$$;

drop trigger if exists on_attempt_inserted on public.attempts;
drop function if exists public.handle_new_attempt();
drop function if exists public.get_leaderboard(text);
drop table if exists public.leaderboard_entries;
drop table if exists public.attempts;
