import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "stone" | "grass" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  stone: "bg-stone text-white hover:bg-stone-light",
  grass: "bg-grass text-white hover:bg-grass-dark",
  danger: "bg-redstone text-white hover:bg-redstone-dark",
  gold: "bg-gold text-ink hover:bg-gold-dark hover:text-white",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

function buttonClasses(variant: Variant = "stone", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-ui tracking-wide uppercase transition-colors select-none text-shadow-pixel pixel-bevel pixel-outline active:pixel-bevel-pressed disabled:cursor-not-allowed disabled:opacity-60",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    loading?: boolean;
  };

type LinkProps = CommonProps & { href: string };

function isLinkProps(props: ButtonProps | LinkProps): props is LinkProps {
  return typeof (props as LinkProps).href === "string";
}

/** Blocky button. Pass `href` to render a link that looks like a button. */
export function PixelButton(props: ButtonProps | LinkProps) {
  if (isLinkProps(props)) {
    const { href, variant, size, className, children } = props;
    return (
      <Link href={href} className={buttonClasses(variant, size, className)}>
        {children}
      </Link>
    );
  }

  const {
    variant,
    size,
    className,
    children,
    loading = false,
    disabled,
    type = "button",
    ...rest
  } = props;
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span aria-hidden className="inline-block size-3 animate-block-bounce bg-current" />
      ) : null}
      {children}
    </button>
  );
}
