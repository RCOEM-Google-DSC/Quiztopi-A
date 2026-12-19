import { NextResponse, type NextRequest } from "next/server";
import { authService } from "@/lib/auth";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { clearSessionCookie, isSupabaseConfigured } from "@/lib/auth/session";

/**
 * Unified Authentication & OAuth API Endpoint
 * Handles:
 * - GET: Check current user session and profile
 * - POST with action="signup": Register new user
 * - POST with action="login": Authenticate user
 * - POST with action="oauth": Start Google OAuth sign-in flow
 * - POST with action="logout": Sign out user
 */
export async function GET() {
  try {
    const user = await getCurrentAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }
    return NextResponse.json({ authenticated: true, user }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve session" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case "signup": {
        const { email, password, displayName } = body;
        if (!email || !password) {
          return NextResponse.json(
            { error: "Email and password are required." },
            { status: 400 }
          );
        }
        if (typeof password !== "string" || password.length < 8) {
          return NextResponse.json(
            { error: "Password must be at least 8 characters long." },
            { status: 400 }
          );
        }
        if (
          !/[A-Za-z]/.test(password) ||
          !/[0-9]/.test(password) ||
          !/[^A-Za-z0-9]/.test(password)
        ) {
          return NextResponse.json(
            { error: "Password must contain at least one letter, one number, and one special character." },
            { status: 400 }
          );
        }

        const result = await authService.signUp(email, password, displayName);
        return NextResponse.json(
          {
            message: "Sign-up successful",
            user: {
              id: result.user?.id,
              email: result.user?.email,
              displayName: result.user?.user_metadata?.display_name,
            },
          },
          { status: 201 }
        );
      }

      case "login": {
        const { email, password } = body;
        if (!email || !password) {
          return NextResponse.json(
            { error: "Email and password are required." },
            { status: 400 }
          );
        }

        const result = await authService.signIn(email, password);
        return NextResponse.json(
          {
            message: "Login successful",
            user: {
              id: result.user?.id,
              email: result.user?.email,
              displayName: result.user?.user_metadata?.display_name,
            },
          },
          { status: 200 }
        );
      }

      case "oauth": {
        const { origin } = request.nextUrl;
        const redirectUrl = `${origin}/auth/callback`;
        const oauthUrl = await authService.getOAuthUrl("google", redirectUrl);

        if (!oauthUrl) {
          return NextResponse.json(
            { error: "Could not generate OAuth URL" },
            { status: 500 }
          );
        }

        return NextResponse.json({ url: oauthUrl }, { status: 200 });
      }

      case "logout": {
        await clearSessionCookie();
        if (isSupabaseConfigured()) {
          await authService.signOut();
        }
        return NextResponse.json(
          { message: "Logged out successfully" },
          { status: 200 }
        );
      }

      default:
        return NextResponse.json(
          { error: `Unknown action: ${action}. Supported: signup, login, oauth, logout.` },
          { status: 400 }
        );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Authentication error occurred" },
      { status: 400 }
    );
  }
}
