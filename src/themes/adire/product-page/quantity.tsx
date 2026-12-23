"use client";

import { Minus, Plus } from "lucide-react";
import { iconButton } from "../lib/styles";

/** How many, between a fewest and a most. */
export function Quantity({
  value,
  min = 1,
  max,
  onChange,
  name,
}: {
  value: number;
  min?: number;
  max?: number | null;
  onChange: (value: number) => void;
  name: string;
}) {
  return (
    <div className="inline-flex items-center rounded-[var(--radius)] border border-foreground/30">
      <button
        type="button"
        className={iconButton}
        aria-label={`One fewer ${name}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-[18px]" strokeWidth={1.5} />
      </button>
      <span
        aria-live="polite"
        className="min-w-7 text-center text-[17px] font-medium tabular-nums"
      >
        {value}
      </span>
      <button
        type="button"
        className={iconButton}
        aria-label={`One more ${name}`}
        disabled={max != null && value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-[18px]" strokeWidth={1.5} />
      </button>
    </div>
  );
}
