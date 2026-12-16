-- 20261214000006: show real names for Google (and other OAuth) users.
--
-- Google puts the person's name in raw_user_meta_data->>'name' (and
-- 'full_name'), never in 'display_name'. The old trigger therefore fell back
-- to the email prefix ("shifa.akbani") for every Google sign-up -- visible in
-- the navbar and the leaderboard. Map the OAuth name fields first, then
-- repair existing rows that only have the email-prefix fallback.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, game_id, role)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(coalesce(new.email, ''), '@', 1),
      'player'
    ),
    'PLAYER-' || upper(right(replace(new.id::text, '-', ''), 8)),
    'player'
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

-- Backfill: repair profiles whose display_name is still the email-prefix
-- fallback and whose auth user carries a real OAuth name.
update public.profiles p
   set display_name = fix.real_name
  from (
    select u.id,
           coalesce(
             nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
             nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
             nullif(btrim(u.raw_user_meta_data ->> 'full_name'), '')
           ) as real_name
      from auth.users u
  ) fix
 where fix.id = p.id
   and fix.real_name is not null
   and p.display_name is distinct from fix.real_name
   and (
     p.display_name is null
     or p.display_name = split_part(coalesce((select email from auth.users where id = p.id), ''), '@', 1)
   );
