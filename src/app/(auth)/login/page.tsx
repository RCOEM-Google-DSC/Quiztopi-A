import type { Metadata } from "next";
import { FormMessage } from "@/components/ui/FormMessage";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = { title: "Log in" };

const errorMessages: Record<string, string> = {
  oauth: "Google sign-in didn't work. Please try again.",
  confirm: "That confirmation link is invalid or has expired.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? errorMessages[params.error] : undefined;

  return (
    <PixelPanel title="Log in" variant="dark">
      <div className="flex flex-col gap-4">
        {error ? <FormMessage error={{ code: "UNAUTHENTICATED", message: error }} /> : null}
        <LoginForm next={next} />
        <GoogleButton next={next} />
      </div>
    </PixelPanel>
  );
}
