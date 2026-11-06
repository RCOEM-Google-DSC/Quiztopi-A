import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
  role: "player" | "admin";
}

/** Get current user session from verified JWT, or null if logged out. */
export const getOptionalUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? null,
    role: (profile?.role as "player" | "admin") ?? "player",
  };
});

/** Protects pages and actions: redirects to /login if unauthenticated. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getOptionalUser();
  if (!user) redirect("/login");
  return user;
}

/** Protects admin actions: throws 404 if not admin. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}
