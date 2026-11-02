import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface PixelSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  id: string;
  label: string;
  options: SelectOption[];
  errors?: string[];
  hideLabel?: boolean;
}

/** Native select (works well on phones) styled to match the pixel inputs. */
export function PixelSelect({
  id,
  label,
  options,
  errors,
  hideLabel,
  className,
  ...rest
}: PixelSelectProps) {
  const errorId = errors?.length ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cn("text-xs tracking-wide uppercase", hideLabel && "sr-only")}>
        {label}
      </label>
      <select
        id={id}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={errorId}
        className={cn(
          "w-full cursor-pointer bg-ink px-3 py-2.5 font-body text-base text-white pixel-bevel-pressed",
          className,
        )}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {errors?.length ? (
        <p id={errorId} role="alert" className="font-body text-xs text-redstone">
          {errors.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
