import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface PixelInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  hint?: string;
  errors?: string[];
}

/** Text input with a label, an optional hint and field errors, wired up for screen readers. */
export function PixelInput({ id, label, hint, errors, className, ...rest }: PixelInputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = errors?.length ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs tracking-wide uppercase">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={cn(
          "w-full bg-ink px-3 py-2.5 font-body text-base text-white pixel-bevel-pressed placeholder:text-stone-light",
          errors?.length ? "outline outline-2 outline-redstone" : null,
          className,
        )}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className="font-body text-xs opacity-80">
          {hint}
        </p>
      ) : null}
      {errors?.length ? (
        <p id={errorId} role="alert" className="font-body text-xs text-redstone">
          {errors.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
