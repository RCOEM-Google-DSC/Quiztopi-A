-- Identity and housekeeping triggers: Game ID + profile on sign-up, display-name sync,
-- updated_at timestamps and quiz question counts.
-- Every function revokes EXECUTE from public/anon/authenticated (Postgres grants it to PUBLIC by default).
-- security definer functions always pin search_path = '' and use schema-qualified names.

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger quizzes_touch_updated_at
  before update on public.quizzes
  for each row execute function public.touch_updated_at();
create trigger questions_touch_updated_at
  before update on public.questions
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Game ID: generic word + 4 uppercase hex digits, e.g. EMBER-4F2A.
-- Must match GAME_ID_PATTERN in src/lib/identity/game-id.ts. No Mojang character names.
-- ---------------------------------------------------------------------------
create function public.generate_game_id()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  words constant text[] := array[
    'STONE', 'EMBER', 'PIXEL', 'OAK', 'BIRCH', 'CLAY', 'FLINT', 'IRON', 'GOLD', 'COPPER',
    'QUARTZ', 'MOSS', 'FROST', 'LAVA', 'CORAL', 'AMBER', 'CEDAR', 'SLATE', 'BASALT', 'PRISM',
    'TORCH', 'ANVIL', 'BLOCK', 'CRAFT', 'RUNE', 'GLOW', 'STORM', 'DUSK', 'DAWN', 'MAPLE'
  ];
  candidate text;
begin
  loop
    candidate := words[1 + floor(random() * array_length(words, 1))::int]
      || '-' || upper(lpad(to_hex(floor(random() * 65536)::int), 4, '0'));
    exit when not exists (select 1 from public.profiles where game_id = candidate);
  end loop;
  return candidate;
end;
$$;
revoke execute on function public.generate_game_id() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Sign-up: create the profile and the global-board row.
-- This trigger must NEVER fail (a failing trigger blocks every sign-up), so bad or missing
-- names fall back to the Game ID instead of raising.
-- ---------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_game_id text := public.generate_game_id();
  clean_name  text;
begin
  clean_name := trim(left(regexp_replace(
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',   -- Google
      new.raw_user_meta_data ->> 'name',
      ''
    ),
    '[^A-Za-z0-9_ ]', '', 'g'), 20));
  if char_length(clean_name) < 3 then
    clean_name := new_game_id;
  end if;

  insert into public.profiles (id, game_id, display_name, skin_seed)
  values (new.id, new_game_id, clean_name, new_game_id);

  insert into public.player_stats (user_id, game_id, display_name, skin_id, skin_seed)
  values (new.id, new_game_id, clean_name, 'default', new_game_id);

  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Keep the copied player fields on the boards in sync with the profile.
-- ---------------------------------------------------------------------------
create function public.sync_player_display()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.display_name is distinct from old.display_name
     or new.skin_id is distinct from old.skin_id
     or new.skin_seed is distinct from old.skin_seed then
    update public.player_stats
      set display_name = new.display_name, skin_id = new.skin_id, skin_seed = new.skin_seed
      where user_id = new.id;
    update public.leaderboard_entries
      set display_name = new.display_name, skin_id = new.skin_id, skin_seed = new.skin_seed
      where user_id = new.id;
  end if;
  return new;
end;
$$;
revoke execute on function public.sync_player_display() from public, anon, authenticated;

create trigger profiles_sync_player_display
  after update of display_name, skin_id, skin_seed on public.profiles
  for each row execute function public.sync_player_display();

-- ---------------------------------------------------------------------------
-- quizzes.question_count, so players can see counts without reading questions.
-- ---------------------------------------------------------------------------
create function public.update_question_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_quiz uuid;
begin
  if tg_op = 'DELETE' then
    target_quiz := old.quiz_id;
  else
    target_quiz := new.quiz_id;
  end if;
  update public.quizzes q
    set question_count = (select count(*) from public.questions where quiz_id = q.id)
    where q.id = target_quiz;
  return null;
end;
$$;
revoke execute on function public.update_question_count() from public, anon, authenticated;

create trigger questions_update_question_count
  after insert or delete on public.questions
  for each row execute function public.update_question_count();
