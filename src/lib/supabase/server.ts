import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch (error) {
            // Server Components cannot write cookies (middleware refreshes
            // sessions there) -- but any other write failure must be visible:
            // silently dropping cookies loses OAuth PKCE code verifiers and
            // session tokens, which logs users out right after sign-in.
            console.error("supabase cookie write failed:", error);
          }
        },
      },
    }
  );
}
