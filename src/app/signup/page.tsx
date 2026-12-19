import React from "react";
import { redirect } from "next/navigation";
import { AuthScene } from "@/components/auth/AuthScene";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";
import { getCurrentAuthenticatedUser } from "@/lib/auth/current-user";
import { isDemoConfiguredAction } from "@/app/(auth)/actions";

export const dynamic = "force-dynamic";

interface SignupPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const user = await getCurrentAuthenticatedUser().catch((error: unknown) => {
    console.error("Could not check the existing session before signup:", error);
    return null;
  });
  if (user) {
    redirect("/dashboard");
  }

  const resolvedParams = await searchParams;
  const rawNext =
    typeof resolvedParams.next === "string"
      ? resolvedParams.next
      : typeof resolvedParams.redirect === "string"
      ? resolvedParams.redirect
      : undefined;

  const nextDestination = sanitizeRedirect(rawNext, "/dashboard");
  const isDemoConfigured = await isDemoConfiguredAction();

  return (
    <AuthScene
      key="auth-signup"
      initialFace="signup"
      nextDestination={nextDestination}
      isDemoConfigured={isDemoConfigured}
    />
  );
}
