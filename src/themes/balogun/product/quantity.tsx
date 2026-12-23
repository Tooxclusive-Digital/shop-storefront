"use client";

import { Minus, Plus } from "lucide-react";
import { iconButton, photoCorners } from "../lib/styles";

/** How many: one fewer, the number, one more. */
export function Quantity({
  value,
  onChange,
  min = 1,
  max,
  disabled,
  name,
  tall,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  /** The most there are, or null when that isn't known. */
  max: number | null;
  disabled?: boolean;
  /** What is being counted, for someone who can't see it. */
  name: string;
  /** As tall as the button beside it. */
  tall?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={`How many ${name}`}
      className={`inline-flex items-center border border-foreground/35 bg-background ${photoCorners} ${
        tall ? "h-13 justify-between lg:h-14" : "h-11"
      }`}
    >
      <button
        type="button"
        className={`${iconButton} h-full w-10`}
        aria-label="One fewer"
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-[17px]" strokeWidth={2} aria-hidden />
      </button>
      <span
        aria-live="polite"
        className="min-w-6 text-center text-[16px] font-bold text-foreground tabular-nums"
      >
        {value}
      </span>
      <button
        type="button"
        className={`${iconButton} h-full w-10`}
        aria-label="One more"
        disabled={disabled || (max !== null && value >= max)}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-[17px]" strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}
