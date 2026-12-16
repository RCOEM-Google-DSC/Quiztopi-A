"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function FloatingHeader() {
  const pathname = usePathname();
  const isQuizzes = pathname === "/quizzes" || pathname.startsWith("/quizzes/");
  const isLeaderboard = pathname === "/leaderboard";

  return (
    <header
      id="nav"
      className="fixed left-1/2 top-5 z-40 flex w-[calc(100%-3rem)] max-w-6xl -translate-x-1/2 items-center justify-between rounded-full border border-white/10 bg-[#0e0e10]/95 px-5 py-2.5 shadow-[0_4px_25px_rgba(0,0,0,0.5)]"
    >
      <Link href="/" className="flex items-center gap-3 group" data-cursor="HOME">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white text-black border-2 border-[#4FB3D4]/80 shadow-[0_0_14px_rgba(79,179,212,0.35)] transition-transform duration-200 group-hover:scale-105">
          <span className="font-mono text-sm font-black tracking-tight">QC</span>
        </div>
        <span className="text-base sm:text-lg font-bold tracking-tight text-white font-mono">
          Quiz<span className="text-[#4FB3D4]">Craft</span>
        </span>
      </Link>

      <nav className="flex items-center gap-6 sm:gap-8 text-xs sm:text-sm font-medium text-white/80">
        <Link
          href="/quizzes"
          data-cursor="SHELF"
          className={`relative transition-colors hover:text-white group ${
            isQuizzes ? "text-white" : "text-white/70"
          }`}
        >
          Quizzes
          <span
            className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100 ${
              isQuizzes ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </Link>
        <Link
          href="/leaderboard"
          data-cursor="RANK"
          className={`relative transition-colors hover:text-white group ${
            isLeaderboard ? "text-white" : "text-white/70"
          }`}
        >
          Leaderboard
          <span
            className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100 ${
              isLeaderboard ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </Link>
      </nav>

      <div className="flex items-center gap-3">
        <Link
          href="/login"
          className="hidden sm:inline-block text-xs font-medium text-white/70 hover:text-white transition-colors"
        >
          Sign in
        </Link>
        <Link
          href="/signup"
          data-cursor="SIGNUP"
          className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-black shadow-sm transition-all hover:bg-neutral-200"
        >
          <span>Sign up</span>
          <span className="text-sm">→</span>
        </Link>
      </div>
    </header>
  );
}
