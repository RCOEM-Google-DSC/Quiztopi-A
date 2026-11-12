-- Indexes for the common queries (leaderboard, profile history, quiz lists).

create index idx_questions_quiz       on public.questions (quiz_id, order_index);
create index idx_quizzes_published    on public.quizzes (is_published, created_at desc);
create index idx_attempts_user        on public.quiz_attempts (user_id, created_at desc);
create index idx_attempts_leaderboard on public.quiz_attempts (quiz_id, score desc, completed_at);
create index idx_answers_attempt      on public.quiz_answers (attempt_id);
