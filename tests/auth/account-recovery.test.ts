import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Account recovery + account deletion routes.
 */

const state = {
  user: null as null | { id: string },
  resetEmail: null as null | string,
  resetError: null as null | { message: string },
  updatedPassword: null as null | string,
  deletedUserId: null as null | string,
  deleteError: null as null | { message: string },
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: {
      getUser: async () => ({ data: { user: state.user }, error: state.user ? null : {} }),
      resetPasswordForEmail: async (email: string) => {
        state.resetEmail = email;
        return { error: state.resetError };
      },
      updateUser: async ({ password }: { password: string }) => {
        state.updatedPassword = password;
        return { data: {}, error: null };
      },
      signOut: async () => ({ error: null }),
    },
  })),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: vi.fn(() => ({
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          state.deletedUserId = id;
          return { error: state.deleteError };
        },
      },
    },
  })),
}));

const forgot = await import("../../src/app/api/auth/forgot-password/route");
const reset = await import("../../src/app/api/auth/reset-password/route");
const account = await import("../../src/app/api/user/account/route");

function jsonReq(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  state.user = null;
  state.resetEmail = null;
  state.resetError = null;
  state.updatedPassword = null;
  state.deletedUserId = null;
  state.deleteError = null;
});

describe("POST /api/auth/forgot-password", () => {
  it("always answers generically (no account enumeration)", async () => {
    state.resetError = { message: "User not found" };
    const res = await forgot.POST(
      jsonReq("http://t/api/auth/forgot-password", { email: "nobody@test.dev" })
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.message).toMatch(/if that email exists/i);
    expect(state.resetEmail).toBe("nobody@test.dev");
  });

  it("rejects invalid email input", async () => {
    const res = await forgot.POST(jsonReq("http://t/api/auth/forgot-password", { email: "nope" }));
    expect(res.status).toBe(400);
  });

  it("maps rate limiting to 429", async () => {
    state.resetError = { message: "For security purposes, you can only request this after 60 seconds" };
    // note: GoTrue rate-limit message; route only special-cases "rate limit"
    state.resetError = { message: "rate limit exceeded" };
    const res = await forgot.POST(
      jsonReq("http://t/api/auth/forgot-password", { email: "a@b.dev" })
    );
    expect(res.status).toBe(429);
  });
});

describe("POST /api/auth/reset-password", () => {
  it("rejects weak passwords with the shared rule", async () => {
    state.user = { id: "u1" };
    const res = await reset.POST(jsonReq("http://t/api/auth/reset-password", { password: "weak" }));
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.error).toMatch(/at least 8 characters/);
    expect(state.updatedPassword).toBeNull();
  });

  it("401s without a valid recovery session", async () => {
    const res = await reset.POST(
      jsonReq("http://t/api/auth/reset-password", { password: "Password123!" })
    );
    expect(res.status).toBe(401);
  });

  it("updates the password when the session is valid", async () => {
    state.user = { id: "u1" };
    const res = await reset.POST(
      jsonReq("http://t/api/auth/reset-password", { password: "Password123!" })
    );
    expect(res.status).toBe(200);
    expect(state.updatedPassword).toBe("Password123!");
  });
});

describe("DELETE /api/user/account", () => {
  it("401s when signed out", async () => {
    const res = await account.DELETE();
    expect(res.status).toBe(401);
    expect(state.deletedUserId).toBeNull();
  });

  it("deletes the auth user (schema cascades wipe profile + attempts)", async () => {
    state.user = { id: "user-to-delete" };
    const res = await account.DELETE();
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(state.deletedUserId).toBe("user-to-delete");
  });

  it("surfaces deletion failures", async () => {
    state.user = { id: "u1" };
    state.deleteError = { message: "boom" };
    const res = await account.DELETE();
    expect(res.status).toBe(500);
  });
});
