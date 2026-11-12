"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#070510]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl overflow-hidden border border-purple-400/30 shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-transform duration-200 group-hover:scale-105">
            <img
              src="/images/code-cube.jpg"
              alt="QuizCraft"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            QuizCraft
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-medium text-white transition-colors">
            Home
          </Link>
          <Link href="/#shelf-section" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
            Quizzes
          </Link>
          <Link href="/leaderboard" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
            Leaderboard
          </Link>
          <a href="#features" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
            Features
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full border border-white/10 bg-white/5 px-5 py-1.5 text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="glow-btn rounded-full px-6 py-1.5 text-sm font-medium text-white shadow-lg"
          >
            Sign up
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-zinc-400 hover:text-white md:hidden"
          aria-label="Toggle navigation"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="border-b border-white/10 bg-[#0c091e] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="rounded-xl px-3 py-2 text-base font-medium text-white hover:bg-white/5"
            >
              Home
            </Link>
            <Link
              href="/#shelf-section"
              onClick={() => setIsOpen(false)}
              className="rounded-xl px-3 py-2 text-base font-medium text-zinc-300 hover:bg-white/5"
            >
              Quizzes
            </Link>
            <Link
              href="/leaderboard"
              onClick={() => setIsOpen(false)}
              className="rounded-xl px-3 py-2 text-base font-medium text-zinc-300 hover:bg-white/5"
            >
              Leaderboard
            </Link>
            <a
              href="#features"
              onClick={() => setIsOpen(false)}
              className="rounded-xl px-3 py-2 text-base font-medium text-zinc-300 hover:bg-white/5"
            >
              Features
            </a>
            <div className="mt-2 flex flex-col gap-2 pt-2 border-t border-white/5">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full text-center rounded-full py-2 text-sm font-medium text-zinc-200 bg-white/5"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setIsOpen(false)}
                className="w-full text-center glow-btn rounded-full py-2 text-sm font-medium text-white"
              >
                Sign up
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
