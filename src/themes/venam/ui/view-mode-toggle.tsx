"use client";

import { cn } from "@/lib/utils";

export type VenamViewMode = "grid" | "list";

/**
 * Venam's view switcher — grid of cards, or a list of rows.
 *
 * Replaces the shared three-option column-count control: venam is a
 * free, deliberately simple theme, and "how many columns" is a finer
 * choice than most shoppers want to make. Grid-vs-list is the one that
 * changes how the page actually reads.
 *
 * Its own file (not a variant of the shared control) so changing venam's
 * shop chrome can never alter modave's or lsahome's.
 */
export function ViewModeToggle({
  value,
  onChange,
  className,
}: {
  value: VenamViewMode;
  onChange: (next: VenamViewMode) => void;
  className?: string;
}) {
  const options: Array<{ mode: VenamViewMode; label: string }> = [
    { mode: "grid", label: "Grid view" },
    { mode: "list", label: "List view" },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Product layout"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {options.map(({ mode, label }) => {
        const isActive = value === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => onChange(mode)}
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center rounded-md transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {mode === "grid" ? <GridGlyph /> : <ListGlyph />}
          </button>
        );
      })}
    </div>
  );
}

/** 3x3 dot grid — the card layout. */
function GridGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      {[1, 6.5, 12].map((y) =>
        [1, 6.5, 12].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="3" height="3" rx="0.5" />
        )),
      )}
    </svg>
  );
}

/** Three rows, each a square plus a line — the list layout. */
function ListGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      {/* Three rows on the same 1 / 6.5 / 12 baseline as the grid
          glyph's dot rows, so the two icons share a rhythm and neither
          looks taller than the other in the control. */}
      <rect x="1" y="1" width="3" height="3" rx="0.5" />
      <rect x="6" y="1.9" width="9" height="1.2" rx="0.6" />
      <rect x="1" y="6.5" width="3" height="3" rx="0.5" />
      <rect x="6" y="7.4" width="9" height="1.2" rx="0.6" />
      <rect x="1" y="12" width="3" height="3" rx="0.5" />
      <rect x="6" y="12.9" width="9" height="1.2" rx="0.6" />
    </svg>
  );
}
