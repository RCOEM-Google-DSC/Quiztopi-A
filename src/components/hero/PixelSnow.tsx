"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftPhase: number;
  driftSpeed: number;
  alpha: number;
}

interface SurfaceTracker {
  el: HTMLElement;
  cols: number[];
}

const COL_WIDTH = 4;
const MAX_ACCUM_PX = 6;

export function PixelSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let frameCount = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = false;
    };
    resize();

    const flakeCount = Math.min(95, Math.max(50, Math.floor(width / 16)));
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() < 0.5 ? 2 : Math.random() < 0.85 ? 3 : 4,
      speedY: 0.65 + Math.random() * 0.9,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.015 + Math.random() * 0.02,
      alpha: 0.62 + Math.random() * 0.35,
    }));

    const surfaceEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-snow-surface]")
    );
    const trackers: SurfaceTracker[] = surfaceEls.map((el) => {
      const rect = el.getBoundingClientRect();
      const numCols = Math.max(1, Math.floor(rect.width / COL_WIDTH));
      return { el, cols: new Array<number>(numCols).fill(0) };
    });

    const resetFlake = (flake: Flake) => {
      flake.x = Math.random() * width;
      flake.y = -4;
    };

    const tick = () => {
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);

      const rects = trackers.map((t) => t.el.getBoundingClientRect());

      // Gently melt a random settled pixel occasionally so snow stays light
      if (frameCount % 90 === 0 && trackers.length > 0) {
        const t = trackers[Math.floor(Math.random() * trackers.length)];
        if (t.cols.length > 0) {
          const idx = Math.floor(Math.random() * t.cols.length);
          if (t.cols[idx] > 0) t.cols[idx] = Math.max(0, t.cols[idx] - 2);
        }
      }

      // Draw accumulated pixel snow along top edges of visible surfaces
      for (let i = 0; i < trackers.length; i++) {
        const rect = rects[i];
        if (rect.width <= 0 || rect.bottom < 0 || rect.top > height) continue;

        const cols = trackers[i].cols;
        const expectedCols = Math.max(1, Math.floor(rect.width / COL_WIDTH));
        if (cols.length !== expectedCols) {
          trackers[i].cols = new Array<number>(expectedCols).fill(0);
          continue;
        }

        for (let c = 0; c < cols.length; c++) {
          const h = cols[c];
          if (h <= 0) continue;
          const drawX = Math.round(rect.left + c * COL_WIDTH);
          const drawY = Math.round(rect.top - h);
          ctx.fillStyle = "rgba(247, 243, 232, 0.88)";
          ctx.fillRect(drawX, drawY, COL_WIDTH, h);
        }
      }

      // Update & draw falling pixel flakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.driftPhase += f.driftSpeed;
        f.x += Math.sin(f.driftPhase) * 0.28;
        f.y += f.speedY;

        // Check collision with top edges of tracked UI surfaces
        let settled = false;
        for (let s = 0; s < trackers.length; s++) {
          const rect = rects[s];
          if (rect.width <= 0 || rect.top < 0 || rect.top > height) continue;
          if (
            f.x >= rect.left &&
            f.x <= rect.right - COL_WIDTH &&
            f.y >= rect.top - MAX_ACCUM_PX &&
            f.y <= rect.top + 2
          ) {
            const colIdx = Math.floor((f.x - rect.left) / COL_WIDTH);
            const cols = trackers[s].cols;
            if (colIdx >= 0 && colIdx < cols.length && cols[colIdx] < MAX_ACCUM_PX) {
              if (Math.random() < 0.6) {
                cols[colIdx] = Math.min(MAX_ACCUM_PX, cols[colIdx] + 2);
                resetFlake(f);
                settled = true;
                break;
              }
            }
          }
        }

        if (settled) continue;

        if (f.y > height + 4) {
          resetFlake(f);
        } else if (f.x < -4) {
          f.x = width + 2;
        } else if (f.x > width + 4) {
          f.x = -2;
        }

        ctx.fillStyle = `rgba(247, 243, 232, ${f.alpha})`;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
