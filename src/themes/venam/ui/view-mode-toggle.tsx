"use client";

import { cn } from "@/lib/utils";
import type { GridDensity } from "@/shared/ui/grid-density-toggle";

/**
 * Venam's column-count switcher — the same 2/3/4 densities every theme
 * offers, drawn as dot grids rather than the shared control's vertical
 * bars. Each icon is literally the layout it produces: two dots wide,
 * three, four.
 *
 * Its own file rather than a variant of the shared control, so changing
 * venam's shop chrome can never alter modave's or lsahome's.
 */
export function ViewModeToggle({
  value,
  onChange,
  options = [2, 3, 4],
  className,
}: {
  value: GridDensity;
  onChange: (next: GridDensity) => void;
  /** Which densities to offer. Order is preserved. */
  options?: GridDensity[];
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Products per row"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {options.map((count) => {
        const isActive = value === count;
        return (
          <button
            key={count}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${count} products per row`}
            title={`${count} per row`}
            onClick={() => onChange(count)}
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center rounded-md transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <DensityGlyph count={count} />
          </button>
        );
      })}
    </div>
  );
}

/**
 * A grid of dots `count` wide and two rows deep.
 *
 * Dots shrink and tighten as the count rises so all three glyphs occupy
 * the same 16-unit box — otherwise the 4-column icon would read as
 * physically bigger than the 2-column one rather than denser.
 */
function DensityGlyph({ count }: { count: number }) {
  // Sized so all three glyphs span the same 14 units, leaving a 1-unit
  // margin either side of the 16-unit box. Without matching widths the
  // 4-column icon ran edge to edge while the 2-column one sat inset, so
  // the denser option looked physically larger rather than denser.
  const size = count === 2 ? 5 : count === 3 ? 3.4 : 2.4;
  const gap = count === 2 ? 4 : count === 3 ? 1.9 : 1.47;
  const width = count * size + (count - 1) * gap;
  const startX = (16 - width) / 2;

  const rowGap = 2.5;
  const totalHeight = 2 * size + rowGap;
  const startY = (16 - totalHeight) / 2;

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      {[0, 1].map((row) =>
        Array.from({ length: count }).map((_, col) => (
          <rect
            key={`${row}-${col}`}
            x={startX + col * (size + gap)}
            y={startY + row * (size + rowGap)}
            width={size}
            height={size}
            rx={0.5}
          />
        )),
      )}
    </svg>
  );
}
