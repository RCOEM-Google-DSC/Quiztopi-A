-- Row Level Security policies. RLS is already enabled on every table (in the migration that created it).
-- Conventions:
--   * (select auth.uid()) instead of auth.uid(): computed once per query, not once per row.
--   * Policies that call is_admin() are `to authenticated` only.
--   * No policy = no access. Tables without write policies can only be written by the server (service_role).

-- ---------------------------------------------------------------------------
-- is_admin(): security definer, so checking the caller's role doesn't trigger RLS on profiles again.
-- ---------------------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- categories, skins: everyone can read; nobody writes through the API
-- ---------------------------------------------------------------------------
create policy "Everyone can read categories"
  on public.categories for select to anon, authenticated using (true);

create policy "Everyone can read skins"
  on public.skins for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------
-- profiles: logged-in players read profiles (no email is stored here);
-- a player updates only their own row (column grants limit it to name and skin)
-- ---------------------------------------------------------------------------
create policy "Logged-in players can read profiles"
  on public.profiles for select to authenticated using (true);

create policy "Players update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---------------------------------------------------------------------------
-- player_stats, leaderboard_entries: public boards; only triggers write them
-- ---------------------------------------------------------------------------
create policy "Everyone can read the global board"
  on public.player_stats for select to anon, authenticated using (true);

create policy "Everyone can read quiz boards"
  on public.leaderboard_entries for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------
-- quizzes
-- ---------------------------------------------------------------------------
create policy "Published quizzes are public"
  on public.quizzes for select to anon, authenticated
  using (status = 'published');

create policy "Authors see their own quizzes"
  on public.quizzes for select to authenticated
  using (created_by = (select auth.uid()));

create policy "Admins see every quiz"
  on public.quizzes for select to authenticated
  using ((select public.is_admin()));

create policy "Players create quizzes as themselves, never official"
  on public.quizzes for insert to authenticated
  with check (created_by = (select auth.uid()) and is_official = false);

create policy "Authors update their own quizzes"
  on public.quizzes for update to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));

create policy "Admins update any quiz"
  on public.quizzes for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Authors delete their own drafts"
  on public.quizzes for delete to authenticated
  using (created_by = (select auth.uid()) and status = 'draft');

create policy "Admins delete any quiz"
  on public.quizzes for delete to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- questions: players can NOT list questions in advance. The server serves them one at a time.
-- ---------------------------------------------------------------------------
create policy "Authors and admins read their quiz questions"
  on public.questions for select to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = questions.quiz_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  );

create policy "Players read questions they answered in an ended attempt"
  on public.questions for select to authenticated
  using (
    exists (
      select 1
      from public.attempt_answers aa
      join public.attempts a on a.id = aa.attempt_id
      where aa.question_id = questions.id
        and a.user_id = (select auth.uid())
        and a.status <> 'in_progress'
    )
  );

create policy "Authors and admins add questions"
  on public.questions for insert to authenticated
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = questions.quiz_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  );

create policy "Authors and admins edit questions"
  on public.questions for update to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = questions.quiz_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  )
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = questions.quiz_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  );

create policy "Authors and admins delete questions"
  on public.questions for delete to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = questions.quiz_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  );

-- ---------------------------------------------------------------------------
-- question_answers: ONLY the quiz author and admins. Players never read this table
-- (their results use the copy in attempt_answers).
-- ---------------------------------------------------------------------------
create policy "Only authors and admins use the answer key"
  on public.question_answers for all to authenticated
  using (
    exists (
      select 1
      from public.questions qn
      join public.quizzes q on q.id = qn.quiz_id
      where qn.id = question_answers.question_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  )
  with check (
    exists (
      select 1
      from public.questions qn
      join public.quizzes q on q.id = qn.quiz_id
      where qn.id = question_answers.question_id
        and (q.created_by = (select auth.uid()) or (select public.is_admin()))
    )
  );

-- ---------------------------------------------------------------------------
-- attempts: read your own (admins read all). No write policies: only the server writes.
-- ---------------------------------------------------------------------------
create policy "Players read their own attempts"
  on public.attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Admins read all attempts"
  on public.attempts for select to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- attempt_answers: your own answers, and only once the attempt has ended,
-- so correct answers are revealed after finishing, never during play.
-- ---------------------------------------------------------------------------
create policy "Players read their answers after the attempt ends"
  on public.attempt_answers for select to authenticated
  using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id
        and a.user_id = (select auth.uid())
        and a.status <> 'in_progress'
    )
  );
