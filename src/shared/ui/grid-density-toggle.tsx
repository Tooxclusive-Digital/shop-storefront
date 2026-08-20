"use client";

import { cn } from "@/lib/utils";

export type GridDensity = 2 | 3 | 4;

/**
 * Column-count switcher for product grids.
 *
 * Each option draws its own column count as vertical bars, so the control
 * shows what it does rather than relying on abstract grid glyphs. That
 * replaces an icon-set approach where 2- and 3-column used different
 * react-icons at different sizes (text-3xl vs text-lg) and 4-column was
 * two 2-column icons placed side by side — three different visual
 * languages in one control, at three different optical weights.
 *
 * Reusable across shop, collections and search: any grid whose density a
 * shopper can change should use this rather than re-implementing it.
 */
export function GridDensityToggle({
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
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border p-1",
        className,
      )}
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
              "flex h-8 cursor-pointer items-center justify-center gap-[3px] rounded-full px-2.5 transition-colors duration-200",
              isActive
                ? "bg-primary"
                : "hover:bg-muted",
            )}
          >
            {/* One bar per column. Bars thin as the count rises, so the
                control's own width stays constant across options. */}
            {Array.from({ length: count }).map((_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn(
                  "block h-3.5 rounded-[1px] transition-colors duration-200",
                  count === 2 ? "w-[5px]" : count === 3 ? "w-[4px]" : "w-[3px]",
                  isActive ? "bg-primary-foreground" : "bg-muted-foreground",
                )}
              />
            ))}
          </button>
        );
      })}
    </div>
  );
}
