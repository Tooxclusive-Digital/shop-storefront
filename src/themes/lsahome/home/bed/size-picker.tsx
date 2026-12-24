"use client";

import { cn } from "@/lib/utils";
import { BED_SIZES, pickBedSize, useBedSize } from "./bed-size";

/** Six beds drawn to scale, to pick from. */
export function SizePicker({ className }: { className?: string }) {
  const size = useBedSize();

  return (
    <div
      role="group"
      aria-label="Your bed size"
      className={cn(
        "flex items-end justify-between gap-0.5 [--u:0.234] xl:justify-start xl:gap-4.5 xl:[--u:0.3]",
        className,
      )}
    >
      {BED_SIZES.map((s) => {
        const on = s === size;
        return (
          <button
            key={s.name}
            type="button"
            aria-pressed={on}
            onClick={() => pickBedSize(s)}
            className="flex min-h-24 min-w-10 cursor-pointer flex-col items-center justify-end text-center leading-tight xl:min-h-28 xl:min-w-14.5"
          >
            <span
              className={cn(
                "mb-2.5 flex justify-center gap-0.75 rounded-md border-[1.5px] border-primary px-1 py-1.25 transition-colors",
                on ? "bg-primary" : "bg-white",
              )}
              style={{
                width: `calc(${s.width}px * var(--u))`,
                height: `calc(${s.length}px * var(--u))`,
              }}
            >
              {/* Pillows: one on a Twin, two on the rest. */}
              {(s.name === "Twin" ? [0] : [0, 1]).map((i) => (
                <i
                  key={i}
                  className="h-2 max-w-6.5 flex-1 rounded-[3px] border border-primary bg-white xl:h-2.75"
                />
              ))}
            </span>
            <b className="text-[clamp(12px,3.6vw,14px)] font-semibold whitespace-nowrap md:text-[13px] xl:text-[15px]">
              {s.name}
            </b>
            <small className="mt-0.5 text-xs whitespace-nowrap text-secondary xl:text-[13px]">
              {s.feet}
            </small>
          </button>
        );
      })}
    </div>
  );
}
