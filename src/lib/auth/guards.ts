import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/routes";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
}

/** The logged-in user from verified JWT claims (never getSession()), or null. Cached per request. */
export const getOptionalUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
});

/** Use at the top of every protected page, query and action. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getOptionalUser();
  if (!user) redirect(routes.login);
  return user;
}

export const isAdmin = cache(async (userId: string): Promise<boolean> => {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  return data?.role === "admin";
});

/** Admin-only pages and actions. Non-admins get a 404, so the admin area's existence isn't revealed. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!(await isAdmin(user.id))) notFound();
  return user;
}
