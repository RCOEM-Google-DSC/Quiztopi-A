"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, RotateCcw, Trophy, Award, Clock } from "lucide-react";
import { getQuizById } from "@/lib/quizzes";
import { ElasticButton } from "@/components/ElasticButton";
import { FloatingHeader } from "@/components/FloatingHeader";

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
    <main className="min-h-screen bg-[#0b0a09] text-white px-6 pt-28 pb-24">
      <FloatingHeader />
      <div className="mx-auto max-w-4xl">
        <Link
          href="/quizzes"
          data-cursor="SHELF"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to bookshelf</span>
        </Link>

        <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-black/60 p-8 sm:p-12 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-purple-400">
              Cartridge Completed
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-medium tracking-tight text-white">
              {quiz ? quiz.title : "Performance Analysis"}
            </h1>
            <p className="mt-2 text-sm text-white/50">
              Your telemetry and memory state have been validated.
            </p>

            {notSaved && (
              <div
                role="alert"
                className="mt-6 w-full max-w-xl rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-left font-mono text-xs text-amber-200"
              >
                <p className="font-semibold uppercase tracking-wider text-amber-300">
                  XP not saved to leaderboard
                </p>
                <p className="mt-1 text-amber-100/80">
                  {saveError || "Your attempt could not be persisted. Check your login session and database schema."}
                </p>
              </div>
            )}

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-white/40">Score</span>
                <p className="mt-1 font-mono text-2xl sm:text-3xl font-semibold text-white">
                  {score}/{total}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-white/40">Accuracy</span>
                <p className="mt-1 font-mono text-2xl sm:text-3xl font-semibold text-emerald-400">
                  {accuracy}%
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-white/40">XP Earned</span>
                <p className="mt-1 flex items-center justify-center gap-1 font-mono text-2xl sm:text-3xl font-semibold text-purple-400">
                  <Award className="h-5 w-5" />
                  +{xp}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <span className="text-[11px] uppercase tracking-wider text-white/40">Time Taken</span>
                <p className="mt-1 flex items-center justify-center gap-1 font-mono text-2xl sm:text-3xl font-semibold text-amber-300">
                  <Clock className="h-5 w-5" />
                  {time}s
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href={`/quizzes/${quizId}`}>
                <ElasticButton tone="light">
                  <span className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    <span>Retake Cartridge</span>
                  </span>
                </ElasticButton>
              </Link>
              <Link href="/leaderboard">
                <ElasticButton tone="dark">
                  <span className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    <span>View leaderboard</span>
                  </span>
                </ElasticButton>
              </Link>
              <Link
                href="/dashboard"
                data-cursor="DASH"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white/85 transition-colors hover:border-[#4FB3D4]/50 hover:bg-[#4FB3D4]/10 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-[#4FB3D4]" />
                <span>Back to dashboard</span>
              </Link>
            </div>
          </div>
        </div>

        {quiz && (
          <div className="mt-12">
            <h3 className="text-xl font-medium text-white">Question Explanations</h3>
            <div className="mt-6 space-y-4">
              {quiz.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-left backdrop-blur-md"
                >
                  <div className="flex items-center justify-between text-xs text-white/40 font-mono">
                    <span>QUESTION {String(idx + 1).padStart(2, "0")}</span>
                    <span className="text-emerald-400">Answer: {q.options[q.correctAnswer]}</span>
                  </div>
                  <h4 className="mt-2 text-base font-medium text-white">{q.question}</h4>
                  <p className="mt-3 text-xs leading-relaxed text-white/70 border-t border-white/10 pt-3">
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
        <div className="flex min-h-screen items-center justify-center font-mono text-sm text-white/50">
          Loading results telemetry...
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
