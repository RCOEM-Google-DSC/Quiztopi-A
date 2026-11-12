"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Clock, Award } from "lucide-react";
import type { Quiz } from "@/lib/quizzes";

type Props = {
  items: Quiz[];
};

export function SpatialQuizShelf({ items }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section className="relative mx-auto mt-12 w-full max-w-6xl px-4 py-16">
      <div className="shelf-scene relative flex min-h-[460px] w-full flex-col justify-end overflow-visible">
        <div className="shelf-track relative z-10 flex items-end justify-center gap-4 sm:gap-6 md:gap-8 pb-3">
          {items.map((quiz, index) => {
            const isPulled = activeId === quiz.id;
            return (
              <div
                key={quiz.id}
                data-cursor="PULL"
                data-pulled={isPulled ? "true" : "false"}
                onMouseEnter={() => setActiveId(quiz.id)}
                onMouseLeave={() => setActiveId((prev) => (prev === quiz.id ? null : prev))}
                onFocus={() => setActiveId(quiz.id)}
                onBlur={() => setActiveId((prev) => (prev === quiz.id ? null : prev))}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setActiveId(null);
                }}
                className="cartridge group relative flex h-64 w-28 sm:h-72 sm:w-36 md:h-80 md:w-44 flex-shrink-0 cursor-pointer flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-b from-white/10 via-white/[0.04] to-black/80 p-4 text-left shadow-[0_20px_40px_rgba(0,0,0,0.6)] backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{
                  transformOrigin: "50% 100%",
                }}
              >
                <div className={`pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br ${quiz.accentColor} opacity-40 transition-opacity duration-500 group-hover:opacity-90`} />

                <div className="relative z-10 flex items-start justify-between">
                  <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white/70">
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-amber-300">
                    <Flame className="h-3 w-3" />
                    {quiz.difficulty}
                  </span>
                </div>

                <div className="relative z-10">
                  <span className="text-[11px] font-medium uppercase tracking-widest text-white/50">
                    {quiz.category}
                  </span>
                  <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-tight text-white group-hover:text-white">
                    {quiz.title}
                  </h3>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-white/60">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3 w-3" />
                    {quiz.timeMinutes}m
                  </span>
                  <span className="flex items-center gap-1 font-mono text-white">
                    <Award className="h-3 w-3 text-purple-400" />
                    {quiz.xp} XP
                  </span>
                </div>

                <div className="tether pointer-events-none absolute left-1/2 top-full h-16 w-px -translate-x-1/2 bg-white/60" />

                <div className="detail pointer-events-auto absolute left-1/2 top-[calc(100%+64px)] z-30 w-72 -translate-x-1/2 rounded-2xl border border-white/15 bg-[#120f0e]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-purple-400">{quiz.category}</span>
                    <span className="font-mono text-xs text-white/50">{quiz.questionCount} Questions</span>
                  </div>
                  <h4 className="mt-2 text-lg font-medium text-white">{quiz.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">{quiz.description}</p>
                  <Link
                    href={`/quizzes/${quiz.id}`}
                    data-cursor="PLAY"
                    className="mt-4 flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-all hover:bg-neutral-200"
                  >
                    <span>Pull to attempt</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-0 h-4 w-full rounded-sm border-t border-white/20 bg-gradient-to-r from-white/5 via-white/15 to-white/5 shadow-[0_15px_30px_rgba(0,0,0,0.9)]" />
        <div className="h-6 w-full bg-gradient-to-b from-black/60 to-transparent" />
      </div>
      <p className="mt-24 text-center text-xs tracking-wider text-white/40 uppercase">
        Hover cartridge to pull · Esc to reset
      </p>
    </section>
  );
}
