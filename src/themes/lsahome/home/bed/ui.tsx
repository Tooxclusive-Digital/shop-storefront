"use client";

import { cn } from "@/lib/utils";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { wholeAmounts } from "@/shared/utils/format-money";
import { useAppSelector } from "@/store/hooks";
import type { BedLineItem } from "./use-bed-bag";

/** The shop's price rules, for a few items together. */
export function useBedPrices() {
  const { canSee } = useCanSeePrice();
  const total = useDisplayLinesTotal();
  const context = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context,
  );

  return {
    canSee,
    sells: canSee && (context ?? "CART") === "CART",
    sumOf: (lines: Pick<BedLineItem, "variant" | "quantity">[]) =>
      wholeAmounts(
        total(
          lines.map((l) => ({
            unitPrice: l.variant.price,
            quantity: l.quantity,
          })),
        ),
      ),
  };
}

export type Dot = {
  name: string;
  hex: string;
  /** Sold out in the size picked. It can still be picked, to see that. */
  soldOut?: boolean;
};

export function ColorDots({
  label,
  dots,
  picked,
  onPick,
  className,
}: {
  label: string;
  dots: Dot[];
  picked: string | null;
  onPick: (name: string) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap", className)}
    >
      {dots.map((dot) => {
        const on = dot.name === picked;
        return (
          <button
            key={dot.name}
            type="button"
            title={dot.soldOut ? `${dot.name}, sold out` : dot.name}
            aria-label={dot.soldOut ? `${dot.name}, sold out` : dot.name}
            aria-pressed={on}
            onClick={() => onPick(dot.name)}
            className="grid h-10 w-8 cursor-pointer place-items-center lg:h-8 lg:w-7 xl:w-6 min-[1400px]:w-7"
          >
            <span
              className={cn(
                "relative block size-5.5 overflow-hidden rounded-full ring-1 ring-foreground/25 ring-inset lg:size-5",
                on && "outline-2 outline-offset-2 outline-foreground",
                dot.soldOut && "opacity-45",
              )}
              style={{ backgroundColor: dot.hex }}
            >
              {dot.soldOut ? (
                <span className="absolute top-1/2 -left-1 h-px w-[140%] -rotate-45 bg-white outline-1 outline-foreground/60" />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
