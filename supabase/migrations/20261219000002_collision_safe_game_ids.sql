create or replace function public.allocate_game_id(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_id text := pg_catalog.upper(pg_catalog.replace(p_user_id::text, '-', ''));
  candidate text;
  attempt integer := 0;
begin
  loop
    candidate := case
      when attempt = 0 then 'PLAYER-' || pg_catalog.right(normalized_id, 8)
      else 'PLAYER-' || normalized_id || '-' || attempt::text
    end;

    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(candidate, 0)
    );

    if not exists (
      select 1
        from public.profiles p
       where p.game_id = candidate
         and p.id <> p_user_id
    ) then
      return candidate;
    end if;

    attempt := attempt + 1;
  end loop;
end;
$$;

revoke all on function public.allocate_game_id(uuid) from public, anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_game_id text;
begin
  v_game_id := public.allocate_game_id(new.id);

  loop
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
        v_game_id,
        'player'
      )
      on conflict (id) do nothing;
      return new;
    exception when unique_violation then
      v_game_id := public.allocate_game_id(new.id);
    end;
  end loop;
end;
$$;

revoke all on function public.handle_new_user() from public;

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
    select nullif(p.game_id, '')
      into v_game_id
      from public.profiles p
     where p.id = v_user.id;

    if v_game_id is null then
      v_game_id := public.allocate_game_id(v_user.id);
    end if;

    loop
      begin
        insert into public.profiles as existing_profile (
          id, display_name, game_id, avatar_url, role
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
        exit;
      exception when unique_violation then
        v_game_id := public.allocate_game_id(v_user.id);
      end;
    end loop;
  end loop;
end;
$$;
