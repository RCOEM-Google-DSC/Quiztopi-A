"use client";

import { useState } from "react";

/**
 * Danger-zone control: permanently deletes the signed-in user's account.
 * (All attempts/scores are removed via schema cascades; quizzes the user
 * created stay, authored as "creator deleted".)
 */
export function DeleteAccountButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Delete your account permanently?\n\nAll your attempts and scores will be removed. This cannot be undone."
    );
    if (!confirmed) return;

    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/user/account", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to delete account.");

      // Session is dead server-side; clear cookies and leave.
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      }).catch(() => undefined);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete account.");
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-none border border-[#a32b3e]/65 bg-[#7c1d2b]/15 p-5 shadow-[4px_4px_0_0_rgba(0,0,0,0.65)]">
      <p className="font-pixel text-[11px] uppercase tracking-[0.16em] text-[#f7b2ba]">
        Danger zone
      </p>
      <p className="mt-1.5 text-xs text-[#f7f3e8]/70">
        Permanently deletes your account, attempts, and scores. This cannot be undone.
      </p>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="font-pixel mt-4 rounded-none border border-[#a32b3e]/80 bg-[#7c1d2b]/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#f7f3e8] shadow-[3px_3px_0_0_rgba(0,0,0,0.65)] transition hover:border-[#f3cf68]/70 hover:bg-[#8e2233] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
      >
        {busy ? "Deleting..." : "Delete my account"}
      </button>
      {error && <p className="font-pixel mt-2 text-xs text-[#ffd5da]">{error}</p>}
    </section>
  );
}
