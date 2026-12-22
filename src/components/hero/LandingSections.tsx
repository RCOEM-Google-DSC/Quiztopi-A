"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Trophy } from "lucide-react";

const topicCards = [
  {
    title: "Data structures",
    category: "DSA",
    image: "/images/card-dsa.jpg",
    description: "Graphs, trees, dynamic programming, and the ideas between them.",
  },
  {
    title: "Java",
    category: "Languages",
    image: "/images/card-java.jpg",
    description: "JVM internals, modern language features, and concurrency.",
  },
  {
    title: "Web development",
    category: "Web",
    image: "/images/card-web.jpg",
    description: "The browser platform, frameworks, and the protocols beneath them.",
  },
  {
    title: "C and C++",
    category: "C / C++",
    image: "/images/card-cpp.jpg",
    description: "Memory, language standards, and systems-level thinking.",
  },
];

export function LandingSections() {
  return (
    <>
      <section
        id="about"
        className="relative overflow-hidden border-y border-[#f3cf68]/30 bg-[#0b1c13] px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-xl">
            <p className="font-pixel text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
              01 / Practice
            </p>
            <h2 className="font-pixel-display mt-3 text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#f7f3e8] sm:text-5xl">
              Curiosity is a skill. Put it to the test.
            </h2>
            <p className="mt-6 max-w-[62ch] text-base leading-7 text-[#f7f3e8]/75">
              Short, focused quizzes for developers who like to know why things work.
              Pick a subject, take a challenge, and see what you want to explore next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/quizzes"
                data-snow-surface
                className="font-pixel inline-flex items-center gap-2 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_18px_rgba(243,207,104,0.26)] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3cf68]"
              >
                Browse the quizzes <ArrowUpRight className="h-4 w-4" />
              </Link>
              <span className="text-sm text-[#c7cfc2]">
                Focused challenges across core developer topics.
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <div
              data-snow-surface
              className="relative overflow-hidden rounded-none border border-[#f3cf68]/45 bg-[#123020] p-3 shadow-[4px_4px_0_0_#7c1d2b,0_0_24px_rgba(243,207,104,0.14)]"
            >
              <img
                src="/images/code-cube.jpg"
                alt="Pixel-art code cube"
                className="h-[220px] w-[220px] object-contain sm:h-[260px] sm:w-[260px]"
                style={{ imageRendering: "pixelated" }}
              />
              <div className="absolute inset-x-3 bottom-3 rounded-none border-t border-[#f3cf68]/35 bg-gradient-to-t from-[#07130d]/95 via-[#07130d]/75 to-transparent px-5 pb-5 pt-14">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-pixel text-[11px] uppercase tracking-[0.16em] text-[#f3cf68]">Your next challenge</p>
                    <p className="font-pixel-display mt-1 text-xl font-semibold text-[#f7f3e8]">One question at a time.</p>
                  </div>
                  <BookOpen className="mb-1 h-5 w-5 shrink-0 text-[#f7dc84]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="topics" className="relative bg-[#07130d] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-pixel text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
                02 / Tracks
              </p>
              <h2 className="font-pixel-display mt-3 max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.03em] text-[#f7f3e8] sm:text-5xl">
                Follow the thread that interests you.
              </h2>
            </div>
            <Link href="/quizzes" className="font-pixel inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-[#f7dc84] transition hover:text-[#f7f3e8]">
              View every quiz <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topicCards.map((topic) => (
              <Link
                key={topic.category}
                href="/quizzes"
                data-snow-surface
                className="group relative isolate flex min-h-[310px] flex-col overflow-hidden rounded-none border border-[#f3cf68]/35 bg-[#112a1d] p-5 shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#f7dc84]/80 hover:bg-[#163625] hover:shadow-[5px_5px_0_0_#7c1d2b,0_0_20px_rgba(243,207,104,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3cf68]"
              >
                <div className="relative -mx-5 -mt-5 mb-5 h-28 overflow-hidden border-b border-[#f3cf68]/30 bg-[#0b1c13]">
                  <img
                    src={topic.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <span className="font-pixel absolute left-4 top-4 rounded-none border border-[#f3cf68]/55 bg-[#7c1d2b]/95 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#f7dc84]">
                    {topic.category}
                  </span>
                </div>
                <h3 className="font-pixel-display text-xl font-semibold text-[#f7f3e8]">{topic.title}</h3>
                <p className="mt-2 text-sm leading-5 text-[#f7f3e8]/75">{topic.description}</p>
                <span className="font-pixel mt-auto inline-flex items-center gap-1.5 pt-4 text-[11px] uppercase tracking-[0.08em] text-[#f7dc84]">
                  Explore topic <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#f3cf68]/30 bg-[#0b1c13] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="font-pixel text-[11px] uppercase tracking-[0.18em] text-[#f3cf68]">
            03 / Loop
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
