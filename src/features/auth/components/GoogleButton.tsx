import { PixelButton } from "@/components/ui/PixelButton";
import { signInWithGoogle } from "../actions";

/** Shown only when NEXT_PUBLIC_GOOGLE_AUTH_ENABLED is "true" (Google must be set up in Supabase first). */
export function GoogleButton({ next }: { next?: string }) {
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true") return null;
  return (
    <form action={signInWithGoogle} className="flex flex-col">
      <input type="hidden" name="next" value={next ?? ""} />
      <PixelButton type="submit" variant="stone">
        Continue with Google
      </PixelButton>
    </form>
  );
}
