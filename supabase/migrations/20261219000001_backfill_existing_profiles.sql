-- Ensure accounts created before the profile trigger have a profile and game ID.
do $$
declare
  v_user record;
  v_game_id text;
begin
  for v_user in
    select id, email, raw_user_meta_data
      from auth.users
     order by id
  loop
    v_game_id :=
      'PLAYER-' || upper(right(replace(v_user.id::text, '-', ''), 8));

    if exists (
      select 1
        from public.profiles p
       where p.game_id = v_game_id
         and p.id <> v_user.id
    ) then
      v_game_id :=
        'PLAYER-' || upper(replace(v_user.id::text, '-', ''));
    end if;

    insert into public.profiles as existing_profile (
      id,
      display_name,
      game_id,
      avatar_url,
      role
    )
    values (
      v_user.id,
      coalesce(
        nullif(btrim(v_user.raw_user_meta_data ->> 'display_name'), ''),
        nullif(btrim(v_user.raw_user_meta_data ->> 'name'), ''),
        nullif(btrim(v_user.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(coalesce(v_user.email, ''), '@', 1), ''),
        'Player'
      ),
      v_game_id,
      coalesce(
        nullif(v_user.raw_user_meta_data ->> 'avatar_url', ''),
        nullif(v_user.raw_user_meta_data ->> 'picture', '')
      ),
      'player'
    )
    on conflict (id) do update
      set game_id = coalesce(
            nullif(existing_profile.game_id, ''),
            excluded.game_id
          ),
          display_name = coalesce(
            nullif(existing_profile.display_name, ''),
            excluded.display_name
          ),
          avatar_url = coalesce(
            existing_profile.avatar_url,
            excluded.avatar_url
          );
  end loop;
end;
$$;
