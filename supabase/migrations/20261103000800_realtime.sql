-- Live leaderboards: stream row changes of the two board tables to subscribed browsers.
-- Supabase Realtime (Postgres Changes) applies each subscriber's RLS SELECT policy to every event;
-- both tables are readable by everyone and hold no private data.
alter publication supabase_realtime add table public.leaderboard_entries, public.player_stats;
