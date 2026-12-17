"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Sparkles, Trophy } from "lucide-react";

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
        className="relative overflow-hidden border-y border-white/[0.07] bg-[#0d0d10] px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-xl">
            <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-5xl">
              Curiosity is a skill. Put it to the test.
            </h2>
            <p className="mt-6 max-w-[62ch] text-base leading-7 text-white/65">
              Short, focused quizzes for developers who like to know why things work.
              Pick a subject, take a challenge, and see what you want to explore next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/quizzes"
                className="inline-flex items-center gap-2 rounded-full bg-[#f2f0ea] px-5 py-3 text-sm font-semibold text-[#111113] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FB3D4]"
              >
                Browse the quizzes <ArrowUpRight className="h-4 w-4" />
              </Link>
              <span className="text-sm text-white/50">
                Focused challenges across core developer topics.
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="relative overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#151518] p-3 shadow-[0_28px_90px_rgba(0,0,0,0.5)]">
              <img
                src="/images/code-cube.jpg"
                alt="Pixel-art code cube"
                className="h-[220px] w-[220px] object-contain sm:h-[260px] sm:w-[260px]"
                style={{ imageRendering: "pixelated" }}
              />
              <div className="absolute inset-x-3 bottom-3 rounded-b-[1rem] bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-5 pt-14">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9ce4f7]">Your next challenge</p>
                    <p className="mt-1 text-xl font-semibold text-white">One question at a time.</p>
                  </div>
                  <BookOpen className="mb-1 h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 hidden w-52 rounded-xl border border-white/10 bg-[#17171a] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.45)] sm:block">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/45">Built around learning</p>
              <p className="mt-2 text-sm leading-5 text-white/80">Practice concepts, not just memorized answers.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="topics" className="relative px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
                Follow the thread that interests you.
              </h2>
            </div>
            <Link href="/quizzes" className="inline-flex items-center gap-2 text-sm text-[#9ce4f7] transition hover:text-white">
              View every quiz <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topicCards.map((topic) => (
              <Link
                key={topic.category}
                href="/quizzes"
                className="group relative isolate flex min-h-[310px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#17171a] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FB3D4]"
              >
                <div className="relative -mx-5 -mt-5 mb-5 h-28 overflow-hidden bg-[#101014]">
                  <img
                    src={topic.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/85">
                    {topic.category}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-white">{topic.title}</h3>
                <p className="mt-2 text-sm leading-5 text-white/70">{topic.description}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-[#a6eaff]">
                  Explore topic <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.07] bg-[#0d0d10] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            Learn by doing, then see how far you’ve climbed.
          </h2>
          <div className="mt-12 grid gap-9 border-t border-white/10 pt-8 md:grid-cols-3">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#9ce4f7]">Choose</span>
              <h3 className="mt-3 text-xl font-semibold">Find your next subject.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">Browse the library by topic and difficulty, then open a quiz that matches your curiosity.</p>
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#9ce4f7]">Challenge</span>
              <h3 className="mt-3 text-xl font-semibold">Think it through.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">Work through focused questions and review explanations after you finish.</p>
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#9ce4f7]">Improve</span>
              <h3 className="mt-3 text-xl font-semibold">Build your own streak.</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">Keep practicing, compare your progress, and return to the ideas you want to master.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 rounded-[1.5rem] border border-[#4FB3D4]/25 bg-[#111518] px-6 py-10 sm:flex-row sm:px-10 sm:py-12">
          <div className="flex items-center gap-5">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#4FB3D4]/20 bg-[#4FB3D4]/10 text-[#4FB3D4] sm:h-20 sm:w-20" aria-hidden="true">
              <Trophy className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="max-w-xl text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
                Ready for your next challenge?
              </h2>
              <p className="mt-3 text-sm text-white/60">Pick a quiz and get started.</p>
            </div>
          </div>
          <Link
            href="/quizzes"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#4FB3D4] px-5 py-3 text-sm font-semibold text-[#071014] transition hover:bg-[#7ed8f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Explore quizzes <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Sparkles className="pointer-events-none absolute right-8 top-8 hidden h-5 w-5 text-[#4FB3D4]/60 lg:block" aria-hidden="true" />
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#080809] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex w-fit items-center gap-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#4FB3D4]/50 bg-white font-mono text-sm font-black text-black">QC</span>
            <span className="font-mono text-sm font-bold">Quiz<span className="text-[#4FB3D4]">Craft</span></span>
          </Link>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/60">
            <Link className="transition hover:text-white" href="/quizzes">Quizzes</Link>
            <Link className="transition hover:text-white" href="/leaderboard">Leaderboard</Link>
            <Link className="transition hover:text-white" href="/dashboard">Dashboard</Link>
            <Link className="transition hover:text-white" href="/login">Sign in</Link>
            <Link className="transition hover:text-white" href="/signup">Create account</Link>
          </nav>
          <p className="text-xs text-white/40">Make curiosity count.</p>
        </div>
      </footer>
    </>
  );
}
