"use client";

import Link from "next/link";
import { ArrowUpRight, Trophy } from "lucide-react";

export function LandingSections() {
  return (
    <>
      <section id="about" className="border-y border-[#f3cf68]/30 bg-[#0b1c13] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="font-pixel text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
            01 / Loop
          </p>
          <h2 className="font-pixel-display mt-3 max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.03em] text-[#f7f3e8] sm:text-5xl">
            Learn by doing, then see how far you’ve climbed.
          </h2>
          <div className="mt-12 grid gap-9 border-t border-[#f3cf68]/30 pt-8 md:grid-cols-3">
            <div>
              <span className="font-pixel text-xs uppercase tracking-widest text-[#f3cf68]">01 · Choose</span>
              <h3 className="font-pixel-display mt-3 text-xl font-semibold text-[#f7f3e8]">Find your next subject.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[#f7f3e8]/70">Browse the library by topic and difficulty, then open a quiz that matches your curiosity.</p>
            </div>
            <div>
              <span className="font-pixel text-xs uppercase tracking-widest text-[#f3cf68]">02 · Challenge</span>
              <h3 className="font-pixel-display mt-3 text-xl font-semibold text-[#f7f3e8]">Think it through.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[#f7f3e8]/70">Work through focused questions and review explanations after you finish.</p>
            </div>
            <div>
              <span className="font-pixel text-xs uppercase tracking-widest text-[#f3cf68]">03 · Improve</span>
              <h3 className="font-pixel-display mt-3 text-xl font-semibold text-[#f7f3e8]">Build your own streak.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[#f7f3e8]/70">Keep practicing, compare your progress, and return to the ideas you want to master.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#07130d] px-5 py-20 sm:px-8 sm:py-28">
        <div
          data-snow-surface
          className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 rounded-none border border-[#f3cf68]/45 bg-[#112a1d] px-6 py-10 shadow-[4px_4px_0_0_#7c1d2b,0_0_26px_rgba(243,207,104,0.14)] sm:flex-row sm:px-10 sm:py-12"
        >
          <div className="flex items-center gap-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-none border border-[#f7dc84]/75 bg-[#7c1d2b] text-[#f7dc84] shadow-[0_0_16px_rgba(243,207,104,0.22)] sm:h-20 sm:w-20" aria-hidden="true">
              <Trophy className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="font-pixel-display max-w-xl text-3xl font-semibold leading-tight tracking-[-0.03em] text-[#f7f3e8] sm:text-4xl">
                Ready for your next challenge?
              </h2>
              <p className="mt-3 text-sm text-[#f7f3e8]/70">Pick a quiz and get started.</p>
            </div>
          </div>
          <Link
            href="/quizzes"
            data-snow-surface
            className="font-pixel inline-flex shrink-0 items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_18px_rgba(243,207,104,0.28)] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3cf68]"
          >
            Explore quizzes <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#f3cf68]/30 bg-[#050e09] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex w-fit items-center gap-3 text-[#f7f3e8]">
            <span className="font-pixel flex h-9 w-9 items-center justify-center rounded-none border border-[#f7dc84]/85 bg-metallic-gold text-sm font-bold text-[#0b1911]">QC</span>
            <span className="font-pixel text-sm font-bold">Quiz<span className="text-[#f3cf68]">Craft</span></span>
          </Link>
          <nav aria-label="Footer navigation" className="font-pixel flex flex-wrap gap-x-6 gap-y-3 text-xs uppercase tracking-[0.08em] text-[#f7f3e8]/70">
            <Link className="transition hover:text-[#f7dc84]" href="/quizzes">Quizzes</Link>
            <Link className="transition hover:text-[#f7dc84]" href="/leaderboard">Leaderboard</Link>
            <Link className="transition hover:text-[#f7dc84]" href="/dashboard">Dashboard</Link>
            <Link className="transition hover:text-[#f7dc84]" href="/login">Sign in</Link>
            <Link className="transition hover:text-[#f7dc84]" href="/signup">Create account</Link>
          </nav>
          <p className="font-pixel text-[11px] uppercase tracking-wider text-[#c7cfc2]">Make curiosity count.</p>
        </div>
      </footer>
    </>
  );
}
