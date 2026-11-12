import React from "react";
import { AuthScene } from "@/components/auth/AuthScene";
import { sanitizeRedirect } from "@/lib/auth/safeRedirect";
import { isDemoConfiguredAction } from "@/app/(auth)/actions";

interface SignupPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const resolvedParams = await searchParams;
  const rawNext =
    typeof resolvedParams.next === "string"
      ? resolvedParams.next
      : typeof resolvedParams.redirect === "string"
      ? resolvedParams.redirect
      : undefined;

  const nextDestination = sanitizeRedirect(rawNext, "/quizzes");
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
