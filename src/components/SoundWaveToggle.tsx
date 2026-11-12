"use client";

import { useState } from "react";

export function SoundWaveToggle() {
  const [active, setActive] = useState(false);

  const toggleSound = () => {
    const nextState = !active;
    setActive(nextState);

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(nextState ? 587.33 : 329.63, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch {
      return;
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      data-cursor="SOUND"
      aria-pressed={active}
      aria-label="Sound on/off"
      className="fixed bottom-6 right-6 z-40 flex h-10 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-md transition-colors hover:border-white/30"
    >
      <svg viewBox="0 0 28 12" className="h-3 w-7 overflow-hidden text-white/80" aria-hidden="true">
        <g
          className="transition-transform duration-500 ease-out"
          style={{ transform: active ? "scaleY(1)" : "scaleY(0.12)", transformOrigin: "50% 50%" }}
        >
          <path
            d="M-28 6q3.5-5 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            className={active ? "animate-[sound-wave_1.4s_linear_infinite]" : ""}
          />
        </g>
      </svg>
    </button>
  );
}
