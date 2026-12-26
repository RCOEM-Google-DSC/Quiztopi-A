"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, Award, Clock, LayoutDashboard } from "lucide-react";
import { getQuizById } from "@/lib/quizzes";
import { FloatingHeader } from "@/components/FloatingHeader";
import { PixelSnow } from "@/components/hero/PixelSnow";

function ResultContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const quizId = typeof params.id === "string" ? params.id : "";
  const quiz = getQuizById(quizId);

  const score = parseInt(searchParams.get("score") || "0", 10);
  const total = parseInt(searchParams.get("total") || (quiz ? String(quiz.questions.length) : "1"), 10);
  const xp = parseInt(searchParams.get("xp") || "0", 10);
  const time = parseInt(searchParams.get("time") || "0", 10);
  const savedParam = searchParams.get("saved");
  const saveError = searchParams.get("saveError");
  const notSaved = savedParam === "0";

  const accuracy = Math.round((score / Math.max(1, total)) * 100);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#07130d] font-pixel text-[#f7f3e8] px-6 pt-28 pb-24">
      <FloatingHeader />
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
        <Link
          href="/quizzes"
          data-cursor="SHELF"
          data-snow-surface
          className="inline-flex items-center gap-2 rounded-none border border-[#f3cf68]/35 bg-[#0b1c13] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f7f3e8]/85 shadow-[3px_3px_0_0_rgba(0,0,0,0.55)] transition hover:border-[#f7dc84]/70 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to quizzes</span>
        </Link>

        <div className="mt-8 overflow-hidden rounded-none border border-[#f3cf68]/30 bg-[#0b1c13] p-8 shadow-[6px_6px_0_0_rgba(0,0,0,0.6)] sm:p-12">
          <div className="flex flex-col items-center text-center">
            <span
              data-snow-surface
              className="rounded-none border border-[#f3cf68]/60 bg-[#46151d] px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#f7dc84]"
            >
              Quiz complete
            </span>
            <h1 className="mt-4 font-pixel-display text-3xl font-semibold tracking-tight text-[#f7f3e8] sm:text-4xl">
              {quiz ? quiz.title : "Performance Analysis"}
            </h1>

            {notSaved && (
              <div
                role="alert"
                className="mt-6 w-full max-w-xl rounded-none border border-[#f3cf68]/50 bg-[#46151d] px-4 py-3 text-left text-xs"
              >
                <p className="font-semibold uppercase tracking-[0.14em] text-[#f7dc84]">
                  XP not saved to leaderboard
                </p>
                <p className="mt-1 text-[#f7f3e8]/85">
                  {saveError || "Your attempt could not be persisted. Check your login session and database schema."}
                </p>
              </div>
            )}

            <div className="mt-10 grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 text-center shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]">
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/55">Score</span>
                <p className="mt-1 font-pixel text-2xl font-semibold text-[#f3cf68] sm:text-3xl">
                  {score}/{total}
                </p>
              </div>

              <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 text-center shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]">
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/55">Accuracy</span>
                <p className="mt-1 font-pixel text-2xl font-semibold text-[#f3cf68] sm:text-3xl">
                  {accuracy}%
                </p>
              </div>

              <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 text-center shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]">
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/55">XP Earned</span>
                <p className="mt-1 flex items-center justify-center gap-1 font-pixel text-2xl font-semibold text-[#f3cf68] sm:text-3xl">
                  <Award className="h-5 w-5" />+{xp}
                </p>
              </div>

              <div className="rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 text-center shadow-[3px_3px_0_0_rgba(0,0,0,0.6)]">
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#f7f3e8]/55">Time Taken</span>
                <p className="mt-1 flex items-center justify-center gap-1 font-pixel text-2xl font-semibold text-[#f3cf68] sm:text-3xl">
                  <Clock className="h-5 w-5" />
                  {time}s
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={`/quizzes/${quizId}`}
                data-cursor="CLICK"
                className="inline-flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake quiz</span>
              </Link>
              <Link
                href="/leaderboard"
                data-cursor="CLICK"
                className="inline-flex items-center gap-2 rounded-none border border-[#f3cf68]/45 bg-[#0c1b14] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.6)] transition hover:border-[#f7dc84]/80 hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <Trophy className="h-4 w-4 text-[#f7dc84]" />
                <span>View leaderboard</span>
              </Link>
              <Link
                href="/profile"
                data-cursor="PROFILE"
                className="inline-flex items-center gap-2 rounded-none border border-[#f3cf68]/45 bg-[#0c1b14] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.6)] transition hover:border-[#f7dc84]/80 hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <LayoutDashboard className="h-4 w-4 text-[#f7dc84]" />
                <span>View profile</span>
              </Link>
            </div>
          </div>
        </div>

        {quiz && (
          <div className="mt-12">
            <h3 className="font-pixel-display text-xl font-semibold text-[#f7f3e8]">Question Explanations</h3>
            <div className="mt-6 space-y-4">
              {quiz.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-none border border-[#f3cf68]/25 bg-[#112a1d] p-6 text-left shadow-[3px_3px_0_0_rgba(0,0,0,0.5)]"
                >
                  <div className="flex items-center justify-between font-pixel text-[10px] uppercase tracking-[0.18em] text-[#f7f3e8]/50">
                    <span>QUESTION {String(idx + 1).padStart(2, "0")}</span>
                    <span className="normal-case tracking-normal text-[#f7dc84]">Answer: {q.options[q.correctAnswer]}</span>
                  </div>
                  <h4 className="mt-2 font-pixel-display text-base font-semibold text-[#f7f3e8]">{q.question}</h4>
                  <p className="mt-3 border-t border-[#f3cf68]/15 pt-3 text-xs leading-relaxed text-[#f7f3e8]/70">
                    {q.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#07130d] font-pixel text-sm uppercase tracking-[0.18em] text-[#f3cf68]/70">
          Loading results…
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
