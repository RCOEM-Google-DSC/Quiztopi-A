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

function seedColumns(numCols: number): number[] {
  const cols = new Array<number>(numCols).fill(0);
  if (numCols <= 0) return cols;

  // Keep pixel frost neat and subtle (2px-4px) along the top edge
  let i = 0;
  while (i < numCols) {
    if (Math.random() < 0.65) {
      const clusterLen = Math.min(numCols - i, 3 + Math.floor(Math.random() * 6));
      for (let k = 0; k < clusterLen; k++) {
        const edgeDist = Math.min(k, clusterLen - 1 - k);
        const h = edgeDist === 0 ? 2 : Math.random() < 0.5 ? 4 : 2;
        cols[i + k] = h;
      }
      i += clusterLen + 2 + Math.floor(Math.random() * 4);
    } else {
      i += 2;
    }
  }
  return cols;
}

export function ProfilePixelSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

    const flakeCount = prefersReduced
      ? 0
      : Math.min(115, Math.max(65, Math.floor(width / 13)));

    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() < 0.45 ? 2 : Math.random() < 0.85 ? 3 : 4,
      speedY: 0.7 + Math.random() * 0.95,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.015 + Math.random() * 0.02,
      alpha: 0.68 + Math.random() * 0.3,
    }));

    const surfaceEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-snow-surface]")
    );
    const trackers: SurfaceTracker[] = surfaceEls.map((el) => {
      const rect = el.getBoundingClientRect();
      const numCols = Math.max(1, Math.floor(rect.width / COL_WIDTH));
      return { el, cols: seedColumns(numCols) };
    });

    const resetFlake = (flake: Flake) => {
      flake.x = Math.random() * width;
      flake.y = -4;
    };

    const drawScene = () => {
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);

      const rects = trackers.map((t) => t.el.getBoundingClientRect());

      // Very gentle melt cycle so surfaces never look bare
      if (!prefersReduced && frameCount % 140 === 0 && trackers.length > 0) {
        const t = trackers[Math.floor(Math.random() * trackers.length)];
        if (t.cols.length > 0) {
          const idx = Math.floor(Math.random() * t.cols.length);
          if (t.cols[idx] > 2) t.cols[idx] = Math.max(2, t.cols[idx] - 2);
        }
      }

      // Draw crisp two-tone pixel ice & snow along top edges of tracked surfaces
      for (let i = 0; i < trackers.length; i++) {
        const rect = rects[i];
        if (rect.width <= 0 || rect.bottom < 0 || rect.top > height) continue;

        const cols = trackers[i].cols;
        const expectedCols = Math.max(1, Math.floor(rect.width / COL_WIDTH));
        if (cols.length !== expectedCols) {
          trackers[i].cols = seedColumns(expectedCols);
          continue;
        }

        for (let c = 0; c < cols.length; c++) {
          const h = cols[c];
          if (h <= 0) continue;
          const drawX = Math.round(rect.left + c * COL_WIDTH);
          const drawY = Math.round(rect.top - h + 1);

          // Crisp icy frost base along the border + bright snow cap on top
          ctx.fillStyle = "rgba(182, 224, 245, 0.92)";
          ctx.fillRect(drawX, drawY + Math.max(0, h - 2), COL_WIDTH, 2);
          ctx.fillStyle = "rgba(247, 243, 232, 0.96)";
          ctx.fillRect(drawX, drawY, COL_WIDTH, Math.max(2, h - 1));
        }
      }

      // Update & draw falling pixel flakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.driftPhase += f.driftSpeed;
        f.x += Math.sin(f.driftPhase) * 0.28;
        f.y += f.speedY;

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
              // Let some flakes pass outer cards/header so inner buttons collect snow too
              if (Math.random() < 0.45) {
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
    };

    const tick = () => {
      drawScene();
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", resize);
    drawScene();
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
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
