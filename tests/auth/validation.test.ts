import { describe, it, expect } from "vitest";
import { signInSchema, signUpSchema } from "../../src/lib/auth/schemas";

describe("signInSchema", () => {
  it("validates valid email and password", () => {
    const result = signInSchema.safeParse({
      email: "engineer@company.io",
      password: "password123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("engineer@company.io");
      expect(result.data.password).toBe("password123");
    }
  });

  it("trims whitespace from email and transforms to lowercase", () => {
    const result = signInSchema.safeParse({
      email: "  ALICE@DOMAIN.COM  ",
      password: "secretpassword",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("alice@domain.com");
    }
  });

  it("fails on invalid email format", () => {
    const result = signInSchema.safeParse({
      email: "not-an-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "email");
      expect(issue).toBeDefined();
    }
  });

  it("fails on empty password", () => {
    const result = signInSchema.safeParse({
      email: "engineer@company.io",
      password: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "password");
      expect(issue).toBeDefined();
    }
  });

  it("fails when email is empty", () => {
    const result = signInSchema.safeParse({
      email: "",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("validates valid sign up payload with 8+ char password", () => {
    const result = signUpSchema.safeParse({
      displayName: "Linus Torvalds",
      email: "linus@kernel.org",
      password: "securepassword",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.displayName).toBe("Linus Torvalds");
      expect(result.data.email).toBe("linus@kernel.org");
      expect(result.data.password).toBe("securepassword");
    }
  });

  it("fails when password is shorter than 8 characters", () => {
    const result = signUpSchema.safeParse({
      displayName: "Linus Torvalds",
      email: "linus@kernel.org",
      password: "short",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "password");
      expect(issue).toBeDefined();
      expect(issue?.message).toContain("8 characters");
    }
  });

  it("fails when display name is empty or pure whitespace", () => {
    const result = signUpSchema.safeParse({
      displayName: "   ",
      email: "linus@kernel.org",
      password: "securepassword",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "displayName");
      expect(issue).toBeDefined();
    }
  });

  it("trims display name and email", () => {
    const result = signUpSchema.safeParse({
      displayName: "  Grace Hopper  ",
      email: "  grace@navy.mil  ",
      password: "compilerqueen8",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.displayName).toBe("Grace Hopper");
      expect(result.data.email).toBe("grace@navy.mil");
    }
  });

  it("fails on display name longer than 40 characters", () => {
    const result = signUpSchema.safeParse({
      displayName: "A".repeat(45),
      email: "test@domain.com",
      password: "validpassword",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path[0] === "displayName");
      expect(issue).toBeDefined();
    }
  });
});
