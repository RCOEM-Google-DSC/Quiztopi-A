-- Local-only fixtures. Loaded by `supabase db reset`. NEVER runs in production.
--
-- Where the real data comes from:
--   * Categories and skins (reference data): supabase/migrations/20261103000100_core_tables.sql
--   * Library quizzes: content/quizzes/*.json, loaded with `npm run content:seed`
--   * Players: sign up in the app (http://localhost:3000/signup). Local email confirmation is off.
--
-- To make yourself an admin locally, run this in Studio (http://127.0.0.1:54323) after signing up:
--   update public.profiles set role = 'admin' where game_id = 'YOUR-GAMEID';
select 1;
