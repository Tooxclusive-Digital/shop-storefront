"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  optionLabel,
  optionStock,
  pickableOptions,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { sortSizes } from "../lib/sizes";

/** A product's options as short lists, nothing chosen to begin with. */
export function ProductChoices({
  product,
  picks,
  onPick,
  missing,
}: {
  product: Product;
  picks: Picks;
  onPick: (option: string, value: string | null) => void;
  /** Mark the ones still to choose, after a try without them. */
  missing?: boolean;
}) {
  const id = useId();
  const options = pickableOptions(product.attributes);
  if (!options.length) return null;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {options.map((option, i) => {
        const label = optionLabel(option.name);
        const values = isColourOption(option.name)
          ? option.options
          : sortSizes(option.options);
        const unset = missing && !picks[option.name];
        return (
          <span key={option.name} className="relative">
            <label htmlFor={`${id}-${i}`} className="sr-only">
              {label} for {product.name}
            </label>
            <select
              id={`${id}-${i}`}
              value={picks[option.name] ?? ""}
              data-unset={!picks[option.name] || undefined}
              aria-invalid={unset || undefined}
              onChange={(e) => onPick(option.name, e.target.value || null)}
              className={`h-11 max-w-44 cursor-pointer appearance-none truncate border-b bg-transparent pr-6 text-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                unset ? "border-destructive" : "border-foreground/30"
              }`}
            >
              <option value="">{label}</option>
              {values.map((value) => {
                const out =
                  optionStock(
                    product.variations,
                    { ...picks, [option.name]: null },
                    option.name,
                    value,
                  ) === "out";
                return (
                  <option key={value} value={value} disabled={out}>
                    {out ? `${value}, sold out` : value}
                  </option>
                );
              })}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2"
              strokeWidth={1.5}
              aria-hidden
            />
          </span>
        );
      })}
    </div>
  );
}
