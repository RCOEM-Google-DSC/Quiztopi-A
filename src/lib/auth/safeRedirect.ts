export function sanitizeRedirect(
  target: string | null | undefined,
  fallback = "/quizzes"
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  const trimmed = target.trim();
  if (!trimmed) {
    return fallback;
  }

  if (!trimmed.startsWith("/")) {
    return fallback;
  }

  if (trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.includes("javascript:") ||
    lower.includes("data:") ||
    lower.includes("vbscript:") ||
    lower.includes("http:") ||
    lower.includes("https:")
  ) {
    return fallback;
  }

  if (/[\r\n\t\0]/.test(trimmed)) {
    return fallback;
  }

  try {
    const dummyUrl = new URL(trimmed, "http://localhost");
    return dummyUrl.pathname + dummyUrl.search + dummyUrl.hash;
  } catch {
    return fallback;
  }
}

export const sanitizeRedirectUrl = sanitizeRedirect;
