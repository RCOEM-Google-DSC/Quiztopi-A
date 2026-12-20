"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { getQuizById, type Quiz } from "@/lib/quizzes";
import { TimelineScrubber } from "@/components/TimelineScrubber";
import { ElasticButton } from "@/components/ElasticButton";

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
      <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center text-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#4FB3D4]" />
        <p className="mt-3 font-mono text-xs text-white/55">Loading quiz...</p>
      </main>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold text-white">Quiz Cartridge Not Found</h1>
        <p className="mt-3 text-sm text-white/50">The requested quiz cartridge is not in the shelf.</p>
        <Link href="/quizzes" className="mt-6">
          <ElasticButton>Back to shelf</ElasticButton>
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
    <main className="min-h-screen bg-[#0b0a09] text-white px-6 pt-20 pb-24">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <Link
            href="/quizzes"
            data-cursor="SHELF"
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to shelf</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/70">
              {quiz.category}
            </span>
            <span className="font-mono text-xs text-white/40">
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

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.02] p-8 sm:p-12 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-white/40">
              Question {currentIndex + 1} of {quiz.questions.length}
            </span>
            <span className="font-mono text-xs text-white/40">
              {isAnswered ? "Recorded" : "Awaiting input"}
            </span>
          </div>

          <h2 className="mt-4 text-xl sm:text-2xl font-medium tracking-tight text-white leading-relaxed">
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
                  className={`group flex w-full items-center gap-4 rounded-2xl border p-4 sm:p-5 text-left transition-all duration-300 ${
                    isSelected
                      ? "border-white bg-white/10 text-white shadow-[0_0_24px_rgba(255,255,255,0.15)]"
                      : "border-white/10 bg-white/[0.02] text-white/80 hover:border-white/30 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-white text-black"
                        : "border border-white/20 bg-white/5 text-white/70 group-hover:border-white/40 group-hover:text-white"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 text-sm sm:text-base leading-relaxed">{option}</span>
                  {isSelected && <CheckCircle2 className="h-5 w-5 text-white" />}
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
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-xs font-medium text-white/70 transition-colors hover:border-white/30 hover:text-white disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {currentIndex < quiz.questions.length - 1 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setCurrentIndex((prev) => Math.min(quiz.questions.length - 1, prev + 1))}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white px-5 py-3 text-xs font-semibold text-black transition-colors hover:bg-neutral-200 disabled:opacity-50"
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <ElasticButton onClick={handleFinish} tone="light">
              <span className="flex items-center gap-2">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isSubmitting ? "Submitting..." : "Submit Cartridge"}</span>
              </span>
            </ElasticButton>
          )}
        </div>
      </div>
    </main>
  );
}
