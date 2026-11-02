/** Joins class names, skipping falsy values: cn("a", cond && "b") */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const numberFormat = new Intl.NumberFormat("en-US");

/** 12345 -> "12,345" */
export function formatScore(points: number): string {
  return numberFormat.format(points);
}

/** 65_000 -> "1:05", 9_000 -> "0:09" */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** "2026-11-03T10:00:00Z" -> "3 Nov 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Only allows same-site relative paths ("/quizzes"), so `?next=` can't send users to another site.
 * Rejects "//evil.com", "/\\evil.com" and absolute URLs.
 */
export function safeRedirectPath(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
