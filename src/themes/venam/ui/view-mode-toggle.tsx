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
 * A square grid of dots, `count` wide and `count` deep — 2x2, 3x3, 4x4.
 *
 * Both dimensions track the density, so the 3-column icon has three rows
 * and the 4-column icon four. Drawing every glyph two rows deep (as an
 * earlier version did) made the 3- and 4-column icons differ only in
 * width, which read as the same picture stretched rather than as
 * different densities.
 *
 * Dots shrink and tighten as the count rises so all three glyphs span
 * the same 14 of the 16-unit box, leaving a 1-unit margin. Without that
 * the 4-column icon ran edge to edge while the 2-column one sat inset,
 * making the denser option look physically larger rather than denser.
 */
function DensityGlyph({ count }: { count: number }) {
  const SPAN = 14;
  // Dot-to-gap ratio held roughly constant so the grids read as the same
  // family at every density.
  const gap = count === 2 ? 4 : count === 3 ? 2.2 : 1.6;
  const size = (SPAN - (count - 1) * gap) / count;
  const start = (16 - SPAN) / 2;

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      {Array.from({ length: count }).map((_, row) =>
        Array.from({ length: count }).map((_, col) => (
          <rect
            key={`${row}-${col}`}
            x={start + col * (size + gap)}
            y={start + row * (size + gap)}
            width={size}
            height={size}
            rx={0.5}
          />
        )),
      )}
    </svg>
  );
}
