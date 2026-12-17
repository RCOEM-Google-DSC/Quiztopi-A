-- 12 demo users with profiles.
--
-- Single source of truth for the seeded data:
--   quiz content ....... seed_quiz_content.sql
--   demo attempts ...... REMOVED (seed_attempts.sql is a no-op: the
--                        leaderboard is live-only, real players just play)
-- (The Wave-1 quizzes / leaderboard_entries seed blocks were removed with
-- the Wave-1 tables in migration 20261214000002.)

do $$
declare
  u_kanishk uuid := '00000000-0000-0000-0000-000000000001'::uuid;
  u_mahi uuid := '00000000-0000-0000-0000-000000000002'::uuid;
  u_vedant uuid := '00000000-0000-0000-0000-000000000003'::uuid;
  u_yash uuid := '00000000-0000-0000-0000-000000000004'::uuid;
  u_rushabh uuid := '00000000-0000-0000-0000-000000000005'::uuid;
  u_aarav uuid := '00000000-0000-0000-0000-000000000006'::uuid;
  u_ananya uuid := '00000000-0000-0000-0000-000000000007'::uuid;
  u_dev uuid := '00000000-0000-0000-0000-000000000008'::uuid;
  u_priya uuid := '00000000-0000-0000-0000-000000000009'::uuid;
  u_rohan uuid := '00000000-0000-0000-0000-000000000010'::uuid;
  u_sneha uuid := '00000000-0000-0000-0000-000000000011'::uuid;
  u_vikram uuid := '00000000-0000-0000-0000-000000000012'::uuid;
begin
  insert into auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
  values
    (u_kanishk, 'kanishk@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Kanishk"}'::jsonb),
    (u_mahi, 'mahi@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Mahi"}'::jsonb),
    (u_vedant, 'vedant@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Vedant"}'::jsonb),
    (u_yash, 'yash@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Yash (You)"}'::jsonb),
    (u_rushabh, 'rushabh@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Rushabh"}'::jsonb),
    (u_aarav, 'aarav@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Aarav"}'::jsonb),
    (u_ananya, 'ananya@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Ananya"}'::jsonb),
    (u_dev, 'dev@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Dev"}'::jsonb),
    (u_priya, 'priya@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Priya"}'::jsonb),
    (u_rohan, 'rohan@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Rohan"}'::jsonb),
    (u_sneha, 'sneha@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Sneha"}'::jsonb),
    (u_vikram, 'vikram@quizcraft.dev', crypt('Password123!', gen_salt('bf')), now(), '{"display_name": "Vikram"}'::jsonb)
  on conflict (id) do nothing;

  insert into public.profiles (id, display_name, avatar_url, game_id)
  values
    (u_kanishk, 'Kanishk', null, 'PLAYER-00000001'),
    (u_mahi, 'Mahi', null, 'PLAYER-00000002'),
    (u_vedant, 'Vedant', null, 'PLAYER-00000003'),
    (u_yash, 'Yash (You)', null, 'PLAYER-00000004'),
    (u_rushabh, 'Rushabh', null, 'PLAYER-00000005'),
    (u_aarav, 'Aarav', null, 'PLAYER-00000006'),
    (u_ananya, 'Ananya', null, 'PLAYER-00000007'),
    (u_dev, 'Dev', null, 'PLAYER-00000008'),
    (u_priya, 'Priya', null, 'PLAYER-00000009'),
    (u_rohan, 'Rohan', null, 'PLAYER-00000010'),
    (u_sneha, 'Sneha', null, 'PLAYER-00000011'),
    (u_vikram, 'Vikram', null, 'PLAYER-00000012')
  on conflict (id) do update set
    display_name = excluded.display_name,
    game_id = excluded.game_id;
exception
  when foreign_key_violation then
    insert into public.profiles (id, display_name, avatar_url, game_id)
    values
      (u_kanishk, 'Kanishk', null, 'PLAYER-00000001'),
      (u_mahi, 'Mahi', null, 'PLAYER-00000002'),
      (u_vedant, 'Vedant', null, 'PLAYER-00000003'),
      (u_yash, 'Yash (You)', null, 'PLAYER-00000004'),
      (u_rushabh, 'Rushabh', null, 'PLAYER-00000005'),
      (u_aarav, 'Aarav', null, 'PLAYER-00000006'),
      (u_ananya, 'Ananya', null, 'PLAYER-00000007'),
      (u_dev, 'Dev', null, 'PLAYER-00000008'),
      (u_priya, 'Priya', null, 'PLAYER-00000009'),
      (u_rohan, 'Rohan', null, 'PLAYER-00000010'),
      (u_sneha, 'Sneha', null, 'PLAYER-00000011'),
      (u_vikram, 'Vikram', null, 'PLAYER-00000012')
    on conflict (id) do nothing;
end;
$$;
