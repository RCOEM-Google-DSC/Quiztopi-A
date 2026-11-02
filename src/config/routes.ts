/** Route builders, so links never hard-code paths. */
export const routes = {
  home: "/",
  login: "/login",
  signup: "/signup",
  quizzes: "/quizzes",
  quiz: (quizId: string) => `/quizzes/${quizId}`,
  play: (attemptId: string) => `/play/${attemptId}`,
  results: (attemptId: string) => `/results/${attemptId}`,
  leaderboard: "/leaderboard",
  profile: "/profile",
  player: (gameId: string) => `/players/${encodeURIComponent(gameId)}`,
  builder: "/builder",
  builderNew: "/builder/new",
  builderEdit: (quizId: string) => `/builder/${quizId}`,
  admin: "/admin",
  adminQuizzes: "/admin/quizzes",
} as const;

/** Paths anyone can open without logging in. Every other path needs a session (enforced by src/proxy.ts). */
export const PUBLIC_PATHS: readonly string[] = [
  "/",
  "/login",
  "/signup",
  "/auth/callback",
  "/auth/confirm",
  "/api/health",
];

/** Pages a logged-in user should not see; they are sent to DEFAULT_AFTER_LOGIN instead. */
export const AUTH_PATHS: readonly string[] = ["/login", "/signup"];

export const DEFAULT_AFTER_LOGIN = routes.quizzes;

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.includes(pathname);
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.includes(pathname);
}
