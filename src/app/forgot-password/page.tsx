"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Something went wrong.");
      setStatus("sent");
      setMessage(data?.message || "If that email exists, a reset link has been sent.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b0a09] px-6 text-white">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold">Reset your password</h1>
        <p className="mt-2 text-sm text-white/60">
          Enter your account email and we&apos;ll send you a reset link.
        </p>

        {status === "sent" ? (
          <div className="mt-6 rounded-none border border-white/15 bg-white/5 p-4 text-sm text-white/80">
            {message}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-none border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/40"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full rounded-none bg-white py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {status === "sending" ? "Sending..." : "Send reset link"}
            </button>
            {status === "error" && message && (
              <p className="text-sm text-red-400">{message}</p>
            )}
          </form>
        )}

        <p className="mt-6 text-sm text-white/50">
          <Link href="/login" className="underline hover:text-white">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
