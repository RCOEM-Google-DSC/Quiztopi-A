-- Core tables: categories, skins, profiles, player_stats (+ reference data).
-- Rules for every table: RLS is enabled in the same migration that creates it, and grants are explicit
-- (Supabase no longer exposes new tables to the Data API without a GRANT). Policies live in the RLS migration.

-- ---------------------------------------------------------------------------
-- categories: fixed list used by the catalogue filters
-- ---------------------------------------------------------------------------
create table public.categories (
  id          text primary key check (id ~ '^[a-z][a-z0-9-]*$'),
  name        text not null,
  description text not null default '',
  icon        text not null default 'block',
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);
alter table public.categories enable row level security;

-- ---------------------------------------------------------------------------
-- skins: preset looks a player can pick (the pixel art is generated in TypeScript)
-- ---------------------------------------------------------------------------
create table public.skins (
  id          text primary key check (id ~ '^[a-z][a-z0-9-]*$'),
  name        text not null,
  unlock_rule jsonb,              -- null = free for everyone
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);
alter table public.skins enable row level security;

-- ---------------------------------------------------------------------------
-- profiles: one row per player, created by the sign-up trigger
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  game_id      text not null unique check (game_id ~ '^[A-Z]{3,8}-[0-9A-F]{4}$'),
  display_name text not null check (char_length(display_name) between 3 and 20),
  skin_id      text not null default 'default' references public.skins (id),
  skin_seed    text not null,
  role         text not null default 'player' check (role in ('player', 'admin')),
  inventory    jsonb not null default '{}'::jsonb,   -- booster placeholder
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- ---------------------------------------------------------------------------
-- player_stats: source of the global leaderboard (a Realtime table).
-- Player fields are copied in so one Realtime event can be drawn without another query.
-- ---------------------------------------------------------------------------
create table public.player_stats (
  user_id           uuid primary key references public.profiles (id) on delete cascade,
  game_id           text not null,
  display_name      text not null,
  skin_id           text not null,
  skin_seed         text not null,
  total_points      int  not null default 0 check (total_points >= 0),
  quizzes_completed int  not null default 0,
  attempts_played   int  not null default 0,
  hard_deaths       int  not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.player_stats enable row level security;
create index player_stats_ranking_idx on public.player_stats (total_points desc, updated_at);

-- ---------------------------------------------------------------------------
-- Grants (anon = logged out, authenticated = logged in, service_role = our server only)
-- ---------------------------------------------------------------------------
revoke all on public.categories, public.skins, public.profiles, public.player_stats
  from anon, authenticated;

grant select on public.categories, public.skins, public.player_stats to anon, authenticated;
grant select on public.profiles to authenticated;
-- Players may change only their name and skin (role, game_id and inventory stay server-controlled).
grant update (display_name, skin_id) on public.profiles to authenticated;

grant select, insert, update, delete
  on public.categories, public.skins, public.profiles, public.player_stats
  to service_role;

-- ---------------------------------------------------------------------------
-- Reference data: lives in a migration (not seed.sql) so production gets it too
-- ---------------------------------------------------------------------------
insert into public.categories (id, name, description, icon, sort_order) values
  ('mobs',               'Mobs',                 'Creatures of the overworld and beyond.', 'mob',      1),
  ('biomes',             'Biomes',               'Deserts, jungles, oceans and more.',      'biome',    2),
  ('redstone',           'Redstone',             'Circuits, contraptions and logic.',       'redstone', 3),
  ('crafting',           'Crafting & Smelting',  'Recipes, tools and furnaces.',            'crafting', 4),
  ('enchanting-brewing', 'Enchanting & Brewing', 'Enchantments and potions.',               'potion',   5),
  ('nether-end',         'Nether & End',         'The fiery Nether and the far End.',       'portal',   6),
  ('history-updates',    'History & Updates',    'How the game grew over the years.',       'book',     7),
  ('speedrun-trivia',    'Speedrun Trivia',      'Routes, tricks and records.',             'clock',    8)
on conflict (id) do nothing;

insert into public.skins (id, name, sort_order) values
  ('default', 'Explorer', 1),
  ('ember',   'Ember',    2),
  ('frost',   'Frost',    3),
  ('moss',    'Moss',     4),
  ('gold',    'Gilded',   5),
  ('shadow',  'Shadow',   6)
on conflict (id) do nothing;
