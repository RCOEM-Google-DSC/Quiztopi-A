import type { Metadata } from "next";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { GoogleButton } from "@/features/auth/components/GoogleButton";
import { SignupForm } from "@/features/auth/components/SignupForm";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <PixelPanel title="Create your player" variant="dark">
      <div className="flex flex-col gap-4">
        <SignupForm />
        <GoogleButton />
      </div>
    </PixelPanel>
  );
}
