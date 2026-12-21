import { describe, it, expect } from "vitest";
import { passwordError } from "../../src/lib/auth/password";

describe("passwordError (single source of truth)", () => {
  it("rejects passwords shorter than 8 characters", () => {
    expect(passwordError("Ab1!")).toBe("Password must be at least 8 characters long.");
    expect(passwordError("")).toBeTruthy();
    expect(passwordError(undefined)).toBeTruthy();
  });

  it("requires a letter, a number, and a special character", () => {
    expect(passwordError("alllettersonly")).toMatch(/letter, one number/);
    expect(passwordError("1234567890")).toMatch(/letter, one number/);
    expect(passwordError("NoSpecial123")).toMatch(/letter, one number/);
    expect(passwordError("nospecial12")).toMatch(/letter, one number/);
  });

  it("accepts a valid password", () => {
    expect(passwordError("Password123!")).toBeNull();
    expect(passwordError("hello@123")).toBeNull();
  });
});
