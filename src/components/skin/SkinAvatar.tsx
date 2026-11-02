import { generateSkin } from "@/lib/identity/skin";
import { cn } from "@/lib/utils";

interface SkinAvatarProps {
  seed: string;
  skinId: string;
  size?: number; // pixels
  label?: string; // accessible name; decorative when omitted
  className?: string;
}

/** Draws a player's procedural 8x8 face as crisp SVG at any size. */
export function SkinAvatar({ seed, skinId, size = 32, label, className }: SkinAvatarProps) {
  const grid = generateSkin(seed, skinId);
  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 outline outline-2 outline-black", className)}
    >
      {grid.map((row, y) =>
        row.map((colour, x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colour} />
        )),
      )}
    </svg>
  );
}
