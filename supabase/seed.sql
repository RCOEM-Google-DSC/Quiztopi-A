insert into public.quizzes (id, title, category, difficulty, xp_reward) values
  ('drag-jvm', 'JVM Garbage Collection Internals', 'Runtime Systems', 'Advanced', 450),
  ('skew-dsa', 'Advanced Graph Algorithms & Flow', 'Computer Science', 'Hard', 550),
  ('repel-cpp', 'Modern C++20 Memory Safety & Concepts', 'Low-Level Systems', 'Expert', 600),
  ('dive-systems', 'Raft Consensus & Distributed Storage', 'Distributed Systems', 'Expert', 650),
  ('magnify-web', 'HTTP/3 QUIC Multiplexing & Networking', 'Web Architecture', 'Medium', 400),
  ('rust-lifetimes', 'Rust Borrow Checker & Async Lifetimes', 'Systems Programming', 'Expert', 500),
  ('prism-webgl', 'Prism Spectral Shader Pipelines', 'Graphics & GPU', 'Advanced', 700),
  ('system-heuristics', 'High-Scale Cache Stampede Mitigation', 'Systems Architecture', 'Master', 750)
on conflict (id) do nothing;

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

  insert into public.profiles (id, display_name, avatar_url)
  values
    (u_kanishk, 'Kanishk', null),
    (u_mahi, 'Mahi', null),
    (u_vedant, 'Vedant', null),
    (u_yash, 'Yash (You)', null),
    (u_rushabh, 'Rushabh', null),
    (u_aarav, 'Aarav', null),
    (u_ananya, 'Ananya', null),
    (u_dev, 'Dev', null),
    (u_priya, 'Priya', null),
    (u_rohan, 'Rohan', null),
    (u_sneha, 'Sneha', null),
    (u_vikram, 'Vikram', null)
  on conflict (id) do update set display_name = excluded.display_name;

  insert into public.leaderboard_entries (user_id, total_xp, accuracy, cartridges_completed, updated_at)
  values
    (u_kanishk, 4820, 96.00, 24, now() - interval '2 minutes'),
    (u_mahi, 4560, 93.00, 22, now() - interval '5 minutes'),
    (u_vedant, 4210, 91.00, 20, now() - interval '12 minutes'),
    (u_yash, 4050, 89.00, 18, now() - interval '15 minutes'),
    (u_rushabh, 3890, 87.00, 17, now() - interval '25 minutes'),
    (u_aarav, 3620, 85.00, 15, now() - interval '40 minutes'),
    (u_ananya, 3410, 84.00, 14, now() - interval '1 hour'),
    (u_dev, 3120, 82.00, 12, now() - interval '2 hours'),
    (u_priya, 2850, 80.00, 11, now() - interval '3 hours'),
    (u_rohan, 2540, 78.00, 10, now() - interval '4 hours'),
    (u_sneha, 2210, 75.00, 8, now() - interval '6 hours'),
    (u_vikram, 1890, 73.00, 7, now() - interval '10 hours')
  on conflict (user_id) do update set
    total_xp = excluded.total_xp,
    accuracy = excluded.accuracy,
    cartridges_completed = excluded.cartridges_completed,
    updated_at = excluded.updated_at;
exception
  when foreign_key_violation then
    insert into public.profiles (id, display_name, avatar_url)
    values
      (u_kanishk, 'Kanishk', null),
      (u_mahi, 'Mahi', null),
      (u_vedant, 'Vedant', null),
      (u_yash, 'Yash (You)', null),
      (u_rushabh, 'Rushabh', null),
      (u_aarav, 'Aarav', null),
      (u_ananya, 'Ananya', null),
      (u_dev, 'Dev', null),
      (u_priya, 'Priya', null),
      (u_rohan, 'Rohan', null),
      (u_sneha, 'Sneha', null),
      (u_vikram, 'Vikram', null)
    on conflict (id) do nothing;
end;
$$;
