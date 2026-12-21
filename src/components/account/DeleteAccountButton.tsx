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
    <section className="mt-10 rounded-xl border border-red-500/30 bg-red-500/5 p-5">
      <h2 className="text-sm font-semibold text-red-400">Danger zone</h2>
      <p className="mt-1 text-xs text-white/60">
        Permanently deletes your account, attempts, and scores. This cannot be undone.
      </p>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="mt-4 rounded-lg border border-red-500/50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-400 hover:bg-red-500/10 disabled:opacity-50"
      >
        {busy ? "Deleting..." : "Delete my account"}
      </button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </section>
  );
}
