revoke all on public.profiles from public, anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;
grant select, insert on public.profiles to service_role;
grant update (display_name) on public.profiles to service_role;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke insert, update, delete on public.quizzes from anon;
grant select on public.quizzes to anon, authenticated;

drop policy if exists "quizzes_public_select" on public.quizzes;
create policy "quizzes_public_select" on public.quizzes
  for select to anon
  using (is_published);

drop policy if exists "quizzes_select" on public.quizzes;
create policy "quizzes_select" on public.quizzes
  for select to authenticated
  using (is_published or creator_id = auth.uid() or public.is_admin());

revoke all on public.quiz_attempts from public, anon;
grant select on public.quiz_attempts to authenticated;

drop policy if exists "attempts_select" on public.quiz_attempts;
create policy "attempts_select" on public.quiz_attempts
  for select to authenticated
  using (true);

notify pgrst, 'reload schema';
