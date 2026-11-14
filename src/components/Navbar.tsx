"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, LogOut, User, Shield } from "lucide-react";

interface UserProfile {
  id: string;
  email: string | null;
  displayName: string;
  role: "player" | "admin";
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setUser(data.user);
          }
        }
      } catch {
        // user not authenticated
      }
    }
    loadUser();
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      setUser(null);
      window.location.href = "/";
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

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

        {user ? (
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 px-3 text-xs font-medium text-white/90">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-500/20 text-purple-300">
                <User className="h-3 w-3" />
              </div>
              <span className="max-w-[120px] truncate">{user.displayName}</span>
              {user.role === "admin" && (
                <span className="flex items-center gap-1 rounded bg-purple-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-purple-200">
                  <Shield className="h-2.5 w-2.5" />
                  Admin
                </span>
              )}
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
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
        )}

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
              {user ? (
                <>
                  <div className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white/90 bg-white/5">
                    <span className="font-medium">{user.displayName}</span>
                    {user.role === "admin" && (
                      <span className="rounded bg-purple-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-purple-200">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleSignOut();
                    }}
                    className="w-full text-center rounded-full py-2 text-sm font-medium text-red-300 bg-red-500/10 border border-red-500/20"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
