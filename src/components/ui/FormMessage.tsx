import type { ActionError } from "@/lib/action-result";
import { cn } from "@/lib/utils";

interface FormMessageProps {
  error?: ActionError | null;
  success?: string | null;
  className?: string;
}

/** Shows the result of a server action under a form. */
export function FormMessage({ error, success, className }: FormMessageProps) {
  if (error) {
    return (
      <p
        role="alert"
        className={cn("bg-redstone-dark/90 px-3 py-2 font-body text-sm text-white", className)}
      >
        {error.message}
      </p>
    );
  }
  if (success) {
    return (
      <p
        role="status"
        className={cn("bg-xp-dark/90 px-3 py-2 font-body text-sm text-white", className)}
      >
        {success}
      </p>
    );
  }
  return null;
}
