"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { getQuizById, type Quiz } from "@/lib/quizzes";
import { TimelineScrubber } from "@/components/TimelineScrubber";
import { PixelSnow } from "@/components/hero/PixelSnow";

interface DbQuestionMeta {
  rawId: string;
  optionIds: number[];
}

export default function QuizRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = typeof params.id === "string" ? params.id : "";
  const staticQuiz = getQuizById(quizId);

  const [remoteQuiz, setRemoteQuiz] = useState<Quiz | null>(null);
  const [dbMeta, setDbMeta] = useState<Record<number, DbQuestionMeta>>({});
  const [loadingRemote, setLoadingRemote] = useState(!staticQuiz);
  const quiz = staticQuiz ?? remoteQuiz;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [seconds, setSeconds] = useState(staticQuiz ? staticQuiz.timeMinutes * 60 : 300);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (staticQuiz || !quizId) return;
    let active = true;
    setLoadingRemote(true);
    fetch(`/api/quizzes/${encodeURIComponent(quizId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.quiz) return;
        const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
        const meta: Record<number, DbQuestionMeta> = {};
        const mappedQuestions = rawQuestions.map(
          (
            q: {
              id: string;
              question_text: string;
              options: Array<string | { id: number; text: string }>;
            },
            idx: number
          ) => {
            const localId = idx + 1;
            const opts = Array.isArray(q.options) ? q.options : [];
            meta[localId] = {
              rawId: q.id,
              optionIds: opts.map((o, i) => (typeof o === "string" ? i : o.id ?? i)),
            };
            return {
              id: localId,
              question: q.question_text,
              options: opts.map((o) => (typeof o === "string" ? o : o.text)),
              correctAnswer: 0,
              explanation: "Graded on server.",
            };
          }
        );

        const totalSec = Math.max(
          30,
          mappedQuestions.length * (data.quiz.time_per_question || 30)
        );
        setDbMeta(meta);
        setSeconds(totalSec);
        setRemoteQuiz({
          id: data.quiz.id,
          number: "DB",
          spineTitle: data.quiz.title.slice(0, 12),
          spineSubtitle: "Community Quiz",
          title: data.quiz.title,
          category: "Systems",
          difficulty: "Medium",
          xp: rawQuestions.reduce(
            (sum: number, q: { points?: number }) => sum + (q.points || 100),
            0
          ),
          questionCount: mappedQuestions.length,
          timeMinutes: Math.max(1, Math.round(totalSec / 60)),
          accentColor: "from-cyan-400 via-sky-300 to-transparent",
          description: data.quiz.description || "",
          bgHex: "#4FB3D4",
          textHex: "#0a0a0a",
          borderHex: "#3898b8",
          questions: mappedQuestions,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingRemote(false);
      });

    return () => {
      active = false;
    };
  }, [staticQuiz, quizId]);

  useEffect(() => {
    if (!quiz) return;
    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 0.1) {
          clearInterval(interval);
          return 0;
        }
        return Math.max(0, prev - 0.1);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [quiz]);

  if (loadingRemote) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#07130d] px-6 text-center font-pixel text-[#f7f3e8]">
        <Loader2 className="h-6 w-6 animate-spin text-[#f3cf68]" />
        <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[#f7f3e8]/55">Loading quiz…</p>
      </main>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#07130d] px-6 text-center font-pixel text-[#f7f3e8]">
        <h1 className="font-pixel-display text-3xl font-semibold tracking-tight text-[#f7f3e8]">Quiz not found</h1>
        <p className="mt-3 text-sm text-[#f7f3e8]/55">This quiz is not on the shelf.</p>
        <Link
          href="/quizzes"
          data-cursor="CLICK"
          className="mt-6 inline-flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Back to quizzes
        </Link>
      </main>
    );
  }

  const currentQuestion = quiz.questions[currentIndex];
  const isAnswered = selectedAnswers[currentQuestion.id] !== undefined;
  const answeredCount = Object.keys(selectedAnswers).length;

  const handleSelectOption = (optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleFinish = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    let correctCount = 0;
    quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount += 1;
      }
    });

    const timeSpent = Math.max(1, Math.round(quiz.timeMinutes * 60 - seconds));
    let earnedXp = Math.round((correctCount / quiz.questions.length) * quiz.xp);
    let attemptId = "";
    let saved = false;
    let saveError = "";

    try {
      const response = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: quiz.questions.map((q) => {
            const selectedIdx = selectedAnswers[q.id];
            const meta = dbMeta[q.id];
            return {
              questionId: meta ? meta.rawId : String(q.id),
              selectedOptionId:
                selectedIdx !== undefined
                  ? meta
                    ? meta.optionIds[selectedIdx] ?? selectedIdx
                    : selectedIdx
                  : null,
            };
          }),
          timeTakenSeconds: timeSpent,
        }),
      });

      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/quizzes/${quiz.id}`)}`);
        return;
      }

      const data = await response.json().catch(() => null);
      if (response.ok) {
        if (data?.xp !== undefined) earnedXp = data.xp;
        if (data?.correctCount !== undefined) correctCount = data.correctCount;
        if (data?.attemptId) attemptId = data.attemptId;
        saved = Boolean(data?.saved);
        if (!saved && typeof data?.saveError === "string") {
          saveError = data.saveError;
        }
      } else {
        saveError =
          response.status === 401
            ? "Please sign in to save your XP and appear on the leaderboard."
            : typeof data?.error === "string"
            ? data.error
            : `Could not save score (${response.status}).`;
      }
    } catch (err) {
      saveError = "Could not reach the server to save your score.";
      console.warn("Backend quiz submission error, falling back to local:", err);
    }
    const attemptQuery = attemptId ? `&attemptId=${encodeURIComponent(attemptId)}` : "";
    const savedQuery = saved
      ? "&saved=1"
      : `&saved=0${saveError ? `&saveError=${encodeURIComponent(saveError)}` : ""}`;
    router.push(
      `/quizzes/${quiz.id}/result?score=${correctCount}&total=${quiz.questions.length}&xp=${earnedXp}&time=${timeSpent}${attemptQuery}${savedQuery}`
    );
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#07130d] font-pixel text-[#f7f3e8] px-6 pt-24 pb-24">
      <PixelSnow />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[420px] overflow-hidden" aria-hidden="true">
        <img
          src="/images/christmas-quiz-bg.jpg?v=3"
          alt=""
          className="h-full w-full object-cover object-center opacity-25"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07130d]/80 via-[#07130d]/60 to-[#07130d]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <Link
            href="/quizzes"
            data-cursor="SHELF"
            className="flex items-center gap-2 rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f7f3e8]/85 shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] transition hover:border-[#f7dc84]/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to shelf</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#f3cf68]">
              {quiz.category}
            </span>
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#f7f3e8]/45">
              {answeredCount}/{quiz.questions.length} answered
            </span>
          </div>
        </div>

        <TimelineScrubber
          total={quiz.questions.length}
          index={currentIndex}
          seconds={seconds}
          onSelect={(idx) => setCurrentIndex(idx)}
        />

        <div className="mt-8 rounded-none border border-[#f3cf68]/30 bg-[#0b1c13] p-8 shadow-[6px_6px_0_0_rgba(0,0,0,0.6)] sm:p-12">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#f3cf68]/85">
              Question {currentIndex + 1} of {quiz.questions.length}
            </span>
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#f7f3e8]/45">
              {isAnswered ? "Recorded" : "Awaiting input"}
            </span>
          </div>

          <h2 className="mt-4 font-pixel-display text-xl font-semibold leading-snug tracking-tight text-[#f7f3e8] sm:text-2xl">
            {currentQuestion.question}
          </h2>

          <div className="mt-8 space-y-3">
            {currentQuestion.options.map((option, optIdx) => {
              const isSelected = selectedAnswers[currentQuestion.id] === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={optIdx}
                  type="button"
                  data-cursor="SELECT"
                  onClick={() => handleSelectOption(optIdx)}
                  className={`group flex w-full items-center gap-4 rounded-none border p-4 text-left transition-all duration-200 sm:p-5 ${
                    isSelected
                      ? "border-[#f3cf68] bg-[#46151d] text-[#f7f3e8] shadow-[3px_3px_0_0_#f3cf68]"
                      : "border-[#f3cf68]/25 bg-[#112a1d] text-[#f7f3e8]/85 shadow-[3px_3px_0_0_rgba(0,0,0,0.5)] hover:border-[#f7dc84]/70 hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-none border text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-[#f7dc84]/85 bg-metallic-gold text-[#0b1911]"
                        : "border-[#f3cf68]/35 bg-[#0c1b14] text-[#f7f3e8]/75 group-hover:border-[#f7dc84]/70 group-hover:text-white"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed sm:text-base">{option}</span>
                  {isSelected && <CheckCircle2 className="h-5 w-5 text-[#f7dc84]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            disabled={currentIndex === 0 || isSubmitting}
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            className="flex items-center gap-2 rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f7f3e8]/75 shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] transition hover:border-[#f7dc84]/70 hover:text-white disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {currentIndex < quiz.questions.length - 1 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setCurrentIndex((prev) => Math.min(quiz.questions.length - 1, prev + 1))}
              data-cursor="CLICK"
              className="flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isSubmitting}
              data-cursor="CLICK"
              className="flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? "Submitting…" : "Submit Quiz"}</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
