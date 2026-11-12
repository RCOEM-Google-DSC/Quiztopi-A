import { describe, it, expect } from "vitest";
import { sanitizeRedirectUrl } from "../../src/lib/auth/safeRedirect";

describe("sanitizeRedirectUrl", () => {
  it("returns default fallback when input is undefined, null, or empty string", () => {
    expect(sanitizeRedirectUrl(undefined)).toBe("/quizzes");
    expect(sanitizeRedirectUrl(null)).toBe("/quizzes");
    expect(sanitizeRedirectUrl("")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("   ")).toBe("/quizzes");
    expect(sanitizeRedirectUrl(undefined, "/custom")).toBe("/custom");
  });

  it("permits safe relative application routes", () => {
    expect(sanitizeRedirectUrl("/quizzes")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("/leaderboard")).toBe("/leaderboard");
    expect(sanitizeRedirectUrl("/quizzes/c-plus-plus-20")).toBe(
      "/quizzes/c-plus-plus-20"
    );
    expect(sanitizeRedirectUrl("/leaderboard?tab=weekly&scope=global")).toBe(
      "/leaderboard?tab=weekly&scope=global"
    );
  });

  it("blocks protocol-relative open redirect attacks", () => {
    expect(sanitizeRedirectUrl("//evil.com")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("///evil.com")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("//attacker.com/steal")).toBe("/quizzes");
  });

  it("blocks absolute URL scheme attacks", () => {
    expect(sanitizeRedirectUrl("https://evil.com")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("http://evil.com/login")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("ftp://evil.com/file")).toBe("/quizzes");
  });

  it("blocks dangerous script schemes", () => {
    expect(sanitizeRedirectUrl("javascript:alert(1)")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("data:text/html,<script>alert(1)</script>")).toBe(
      "/quizzes"
    );
    expect(sanitizeRedirectUrl("vbscript:msgbox(1)")).toBe("/quizzes");
  });

  it("blocks backslash open redirects", () => {
    expect(sanitizeRedirectUrl("/\\evil.com")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("\\evil.com")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("/path\\with\\backslash")).toBe("/quizzes");
  });

  it("blocks CRLF control character injection", () => {
    expect(sanitizeRedirectUrl("/quizzes\r\nSet-Cookie:bad=1")).toBe("/quizzes");
    expect(sanitizeRedirectUrl("/quizzes\nLocation:http://evil.com")).toBe(
      "/quizzes"
    );
    expect(sanitizeRedirectUrl("/quizzes\x00evil")).toBe("/quizzes");
  });
});
