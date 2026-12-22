"use client";

const MOON_PIXELS: Array<{ x: number; y: number; color: string }> = (() => {
  const pixels: Array<{ x: number; y: number; color: string }> = [];
  // Crater & mare spot coordinates for realistic lunar surface texture
  const darkSpots = new Set([
    "5,6",
    "6,6",
    "5,7",
    "3,10",
    "4,10",
    "4,11",
    "7,15",
    "8,15",
    "8,16",
  ]);
  const midSpots = new Set([
    "9,3",
    "6,5",
    "4,8",
    "5,9",
    "3,11",
    "5,13",
    "6,14",
    "9,16",
    "11,17",
  ]);
  const highlightPixels = new Set([
    "8,2",
    "6,4",
    "4,6",
    "3,8",
    "2,10",
    "3,12",
    "4,14",
    "6,16",
  ]);

  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      const dxOuter = x - 10;
      const dyOuter = y - 10;
      const inOuter = dxOuter * dxOuter + dyOuter * dyOuter <= 66;

      const dxInner = x - 13.4;
      const dyInner = y - 9.2;
      const inInner = dxInner * dxInner + dyInner * dyInner <= 47;

      if (!inOuter || inInner) continue;

      const key = `${x},${y}`;
      let color = "#ebe4d3"; // base off-white
      if (darkSpots.has(key)) {
        color = "#b8af9c"; // deeper crater / mare spot
      } else if (midSpots.has(key)) {
        color = "#cfc7b4"; // subtle crater rim / shading
      } else if (highlightPixels.has(key)) {
        color = "#f5efe2"; // soft sunlit edge
      }

      pixels.push({ x, y, color });
    }
  }

  return pixels;
})();

export function PixelMoon() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-5 top-24 z-10 select-none sm:left-12 sm:top-28"
    >
      <svg
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
        className="h-20 w-20 opacity-90 drop-shadow-[0_0_18px_rgba(235,228,211,0.22)] sm:h-28 sm:w-28"
      >
        {MOON_PIXELS.map((p) => (
          <rect
            key={`${p.x}-${p.y}`}
            x={p.x}
            y={p.y}
            width={1}
            height={1}
            fill={p.color}
          />
        ))}
      </svg>
    </div>
  );
}
