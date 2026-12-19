import { describe, it, expect } from "vitest";
import { isProtectedRoute } from "@/lib/auth/protectedRoutes";

describe("isProtectedRoute", () => {
  it("keeps public browsing and auth pages open", () => {
    expect(isProtectedRoute("/")).toBe(false);
    expect(isProtectedRoute("/quizzes")).toBe(false);
    expect(isProtectedRoute("/quizzes/")).toBe(false);
    expect(isProtectedRoute("/leaderboard")).toBe(false);
    expect(isProtectedRoute("/login")).toBe(false);
    expect(isProtectedRoute("/signup")).toBe(false);
    expect(isProtectedRoute("/api/quizzes")).toBe(false);
  });

  it("protects quiz attempt, quiz result, profile, and admin pages", () => {
    expect(isProtectedRoute("/quizzes/skew-dsa")).toBe(true);
    expect(isProtectedRoute("/quizzes/skew-dsa/result")).toBe(true);
    expect(isProtectedRoute("/profile")).toBe(true);
    expect(isProtectedRoute("/profile/settings")).toBe(true);
    expect(isProtectedRoute("/admin")).toBe(true);
    expect(isProtectedRoute("/admin/create")).toBe(true);
  });
});
