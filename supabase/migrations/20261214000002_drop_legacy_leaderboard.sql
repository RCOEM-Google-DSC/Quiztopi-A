-- Phase B: drop the dead Wave-1 leaderboard system.
--
-- Wave-1 (attempts + leaderboard_entries + on_attempt_inserted trigger +
-- get_leaderboard()) is not read or written anywhere in the application
-- (verified). The live system is quiz_attempts + quiz_answers + the
-- leaderboard(range) RPC. seed.sql no longer feeds these tables.

drop trigger if exists on_attempt_inserted on public.attempts;
drop function if exists public.handle_new_attempt();
drop function if exists public.get_leaderboard(text);
drop table if exists public.leaderboard_entries;
drop table if exists public.attempts;
