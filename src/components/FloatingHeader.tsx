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
      data-snow-surface
      className="pixel-wood-bg fixed left-1/2 top-5 z-40 flex w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-6xl -translate-x-1/2 items-center justify-between gap-3 rounded-none border-2 border-[#542e1d] px-4 sm:px-5 py-2.5 shadow-[0_4px_0_0_#1a0c07,inset_0_1px_0_rgba(243,207,104,0.22),0_0_22px_rgba(243,207,104,0.1)]"
    >
      <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0" data-cursor="HOME">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-none bg-metallic-gold text-[#1b0f0a] border border-[#f7dc84]/85 shadow-[2px_2px_0_0_#7c1d2b,0_0_14px_rgba(243,207,104,0.3)] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
          <span className="font-pixel text-sm font-bold tracking-tight">QC</span>
        </div>
        <span className="hidden sm:inline text-base sm:text-lg font-bold tracking-tight text-[#f7f3e8] font-pixel">
          Quiz<span className="text-[#f3cf68]">Craft</span>
        </span>
      </Link>

      <nav className="font-pixel flex items-center gap-3.5 sm:gap-7 text-xs uppercase tracking-[0.08em] text-[#f7f3e8]/90">
        {user && (
          <Link
            href="/dashboard"
            data-cursor="DASH"
            className={`relative transition-colors hover:text-white group ${
              isDashboard ? "text-white" : "text-white/65"
            }`}
          >
            Dashboard
            <span
              className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#f3cf68] transition-transform duration-300 group-hover:scale-x-100 ${
                isDashboard ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        )}
        <Link
          href="/quizzes"
          data-cursor="SHELF"
          className={`relative transition-colors hover:text-white group ${
            isQuizzes ? "text-white" : "text-white/65"
          }`}
        >
          Quizzes
          <span
            className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#f3cf68] transition-transform duration-300 group-hover:scale-x-100 ${
              isQuizzes ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </Link>
        <Link
          href="/leaderboard"
          data-cursor="RANK"
          className={`relative transition-colors hover:text-white group ${
            isLeaderboard ? "text-white" : "text-white/65"
          }`}
        >
          Leaderboard
          <span
            className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#f3cf68] transition-transform duration-300 group-hover:scale-x-100 ${
              isLeaderboard ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </Link>
        {user && (
          <Link
            href="/profile"
            data-cursor="PROFILE"
            className={`relative transition-colors hover:text-white group ${
              isProfile ? "text-white" : "text-white/65"
            }`}
          >
            Profile
            <span
              className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#f3cf68] transition-transform duration-300 group-hover:scale-x-100 ${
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
              isAdminRoute ? "text-[#f2f0ea]" : "text-[#e4e0d6]/80"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#e4e0d6]" />
            <span>Admin</span>
            <span
              className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#e4e0d6] transition-transform duration-300 group-hover:scale-x-100 ${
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
              className={`flex items-center gap-2 rounded-none border py-1 pl-1 pr-2.5 sm:pr-3 text-xs font-pixel text-[#f7f3e8] shadow-[2px_2px_0_0_#1a0c07] transition-colors ${
                isProfile
                  ? "border-[#f3cf68]/80 bg-[#522d1e]"
                  : "border-[#7a4630] bg-[#2b160f] hover:border-[#f3cf68]/70 hover:bg-[#3c2016]"
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-none bg-metallic-gold font-pixel text-[11px] font-bold text-[#1b0f0a]">
                {initial}
              </span>
              <span className="hidden sm:inline max-w-[120px] truncate">
                {user.displayName}
              </span>
              {isAdmin && (
                <span className="hidden md:inline-flex items-center gap-1 rounded-none bg-[#7c1d2b] px-1.5 py-0.5 font-pixel text-[9px] font-semibold uppercase tracking-wider text-[#f7dc84] border border-[#f3cf68]/50">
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
              className="font-pixel inline-flex items-center gap-1.5 rounded-none border border-[#a32b3e]/70 bg-[#7c1d2b] px-2.5 sm:px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[2px_2px_0_0_rgba(0,0,0,0.6)] transition hover:border-[#f3cf68]/70 hover:bg-[#8e2233] hover:text-white active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isSigningOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </>
        ) : authLoaded ? (
          <>
            <Link
              href="/login"
              className="font-pixel hidden sm:inline-block px-2 py-1 text-[11px] uppercase tracking-[0.08em] text-[#f7f3e8]/80 hover:text-[#f7dc84] transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              data-cursor="SIGNUP"
              className="font-pixel flex items-center gap-1.5 rounded-none border border-[#f7dc84]/85 bg-metallic-gold px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0b1911] shadow-[3px_3px_0_0_#7c1d2b,0_0_16px_rgba(243,207,104,0.28)] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <span>Sign up</span>
              <span className="text-xs">→</span>
            </Link>
          </>
        ) : (
          <div className="h-8 w-20 rounded-none border border-[#7a4630] bg-[#2b160f] animate-pulse" aria-hidden="true" />
        )}
      </div>
      {signOutError && (
        <p
          role="alert"
          className="font-pixel absolute right-2 top-full mt-2 rounded-none border border-[#a32b3e]/70 bg-[#7c1d2b] px-3 py-2 text-xs text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.7)]"
        >
          {signOutError}
        </p>
      )}
    </header>
  );
}
