"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";

interface HeaderUser {
  id: string;
  email: string | null;
  displayName: string;
  role: "player" | "admin";
}

export function FloatingHeader() {
  const pathname = usePathname();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const isQuizzes = pathname === "/quizzes" || pathname.startsWith("/quizzes/");
  const isLeaderboard = pathname === "/leaderboard";
  const isDashboard = pathname === "/dashboard";
  const isProfile = pathname === "/profile" || pathname.startsWith("/profile/");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdmin = user?.role === "admin";

  const loadSession = useCallback(() => {
    let active = true;
    fetch("/api/auth", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data?.user) {
          setUser({
            id: data.user.id,
            email: data.user.email ?? null,
            displayName: data.user.displayName || data.user.email?.split("@")[0] || "Player",
            role: data.user.role === "admin" ? "admin" : "player",
          });
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return loadSession();
  }, [pathname, loadSession]);

  useEffect(() => {
    const handleProfileUpdated = (event: Event) => {
      const custom = event as CustomEvent<{ displayName?: string }>;
      const nextName = custom.detail?.displayName;
      if (typeof nextName === "string" && nextName.trim()) {
        setUser((prev) => (prev ? { ...prev, displayName: nextName.trim() } : prev));
      }
    };
    window.addEventListener("qc:profile-updated", handleProfileUpdated);
    return () => window.removeEventListener("qc:profile-updated", handleProfileUpdated);
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setSignOutError(null);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Sign out failed. Please try again.";
        throw new Error(message);
      }
      setUser(null);
      window.location.href = "/";
    } catch (err) {
      console.error("Sign out error:", err);
      setSignOutError(
        err instanceof Error ? err.message : "Sign out failed. Please try again."
      );
      setIsSigningOut(false);
    }
  };

  const initial = (user?.displayName || user?.email || "U").trim().charAt(0).toUpperCase() || "U";

  return (
    <header
      id="nav"
      className="fixed left-1/2 top-5 z-40 flex w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-6xl -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-white/10 bg-[#0e0e10]/95 px-4 sm:px-5 py-2.5 shadow-[0_4px_25px_rgba(0,0,0,0.5)] backdrop-blur-md"
    >
      <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0" data-cursor="HOME">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white text-black border-2 border-[#4FB3D4]/80 shadow-[0_0_14px_rgba(79,179,212,0.35)] transition-transform duration-200 group-hover:scale-105">
          <span className="font-mono text-sm font-black tracking-tight">QC</span>
        </div>
        <span className="hidden sm:inline text-base sm:text-lg font-bold tracking-tight text-white font-mono">
          Quiz<span className="text-[#4FB3D4]">Craft</span>
        </span>
      </Link>

      <nav className="flex items-center gap-3.5 sm:gap-7 text-xs sm:text-sm font-medium text-white/80">
        {user && (
          <Link
            href="/dashboard"
            data-cursor="DASH"
            className={`relative transition-colors hover:text-white group ${
              isDashboard ? "text-white" : "text-white/70"
            }`}
          >
            Dashboard
            <span
              className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100 ${
                isDashboard ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        )}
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
        {user && (
          <Link
            href="/profile"
            data-cursor="PROFILE"
            className={`relative transition-colors hover:text-white group ${
              isProfile ? "text-white" : "text-white/70"
            }`}
          >
            Profile
            <span
              className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-[#4FB3D4] transition-transform duration-300 group-hover:scale-x-100 ${
                isProfile ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        )}
        {isAdmin && (
          <Link
            href="/admin"
            data-cursor="ADMIN"
            className={`relative hidden md:inline-flex items-center gap-1.5 transition-colors hover:text-white group ${
              isAdminRoute ? "text-orange-300" : "text-orange-200/80"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-orange-300" />
            <span>Admin</span>
            <span
              className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-orange-300 transition-transform duration-300 group-hover:scale-x-100 ${
                isAdminRoute ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        )}
      </nav>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {user ? (
          <>
            <Link
              href="/profile"
              data-cursor="PROFILE"
              title={`Signed in as ${user.displayName}${user.email ? ` (${user.email})` : ""}`}
              className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 sm:pr-3 text-xs font-medium text-white transition-colors ${
                isProfile
                  ? "border-[#4FB3D4]/60 bg-[#4FB3D4]/15"
                  : "border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10"
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4FB3D4] font-mono text-[11px] font-bold text-[#0a0a0a]">
                {initial}
              </span>
              <span className="hidden sm:inline max-w-[120px] truncate">
                {user.displayName}
              </span>
              {isAdmin && (
                <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-orange-200 border border-orange-400/30">
                  Admin
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              aria-label="Sign out"
              data-cursor="LOGOUT"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 sm:px-3.5 py-1.5 text-xs font-medium text-white/75 transition-colors hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isSigningOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </>
        ) : authLoaded ? (
          <>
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
          </>
        ) : (
          <div className="h-8 w-20 rounded-full bg-white/5 animate-pulse" aria-hidden="true" />
        )}
      </div>
      {signOutError && (
        <p
          role="alert"
          className="absolute right-2 top-full mt-2 rounded-lg border border-red-400/30 bg-[#1a1012] px-3 py-2 text-xs text-red-200 shadow-lg"
        >
          {signOutError}
        </p>
      )}
    </header>
  );
}
