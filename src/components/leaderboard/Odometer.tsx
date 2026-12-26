"use client";

import { memo } from "react";

interface OdometerProps {
  value: number;
  className?: string;
  suffix?: string;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

function OdometerDigit({ digit }: { digit: string }) {
  const isNumber = !isNaN(Number(digit));
  if (!isNumber) {
    return <span className="inline-block tabular-nums select-none">{digit}</span>;
  }

  const num = parseInt(digit, 10);

  return (
    <span
      className="inline-block relative overflow-hidden align-baseline tabular-nums"
      style={{
        height: "1em",
        width: "0.62em",
        verticalAlign: "-0.12em",
      }}
    >
      <span
        className="flex flex-col absolute inset-x-0 top-0 transition-transform duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          transform: `translate3d(0, -${num * 10}%, 0)`,
        }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex items-center justify-center font-pixel"
            style={{ height: "1em" }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export const Odometer = memo(function Odometer({
  value,
  className = "",
  suffix,
}: OdometerProps) {
  const formatted = new Intl.NumberFormat("en-US").format(Math.max(0, Math.round(value)));
  const chars = formatted.split("");

  return (
    <span className={`inline-flex items-baseline font-pixel tracking-tight tabular-nums select-none ${className}`}>
      {chars.map((char, index) => (
        <OdometerDigit key={`${chars.length - index}-${char}`} digit={char} />
      ))}
      {suffix && <span className="ml-1 text-[0.7em] font-mono opacity-50 tracking-normal">{suffix}</span>}
    </span>
  );
});
