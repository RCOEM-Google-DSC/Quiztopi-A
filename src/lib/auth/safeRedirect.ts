export function sanitizeRedirect(
  target: string | null | undefined,
  fallback = "/quizzes"
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  let destination = target.trim();
  if (!destination) {
    return fallback;
  }

  for (let attempt = 0; attempt < 2 && !destination.startsWith("/"); attempt += 1) {
    if (!destination.includes("%")) break;
    try {
      destination = decodeURIComponent(destination);
    } catch {
      return fallback;
    }
  }

  if (
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.includes("\\")
  ) {
    return fallback;
  }

  if (/[\r\n\t\0]/.test(destination)) {
    return fallback;
  }

  try {
    const baseOrigin = "https://quiztopi.invalid";
    const resolved = new URL(destination, baseOrigin);
    if (resolved.origin !== baseOrigin) return fallback;
    return resolved.pathname + resolved.search + resolved.hash;
  } catch {
    return fallback;
  }
}

export const sanitizeRedirectUrl = sanitizeRedirect;
