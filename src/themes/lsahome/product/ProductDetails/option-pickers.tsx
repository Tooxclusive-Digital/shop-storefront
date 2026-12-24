"use client";

import type { Product } from "@/features/Products/types/products";
import {
  findVariation,
  normOption,
  optionLabel,
  optionStock,
} from "@/features/Products/lib/variant-options";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import {
  canDraw,
  sizeOptionOf,
  type Measure,
  type ProductSize,
} from "../facts/measure";
import { SizeDrawing, Tape, photosToCut, scaleFor } from "./size-drawing";
import type { ProductVariant } from "./use-product-variant";

/** Option values read with a capital, however the shop typed them. */
const shown = (s?: string | null) =>
  (s ?? "")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** "Size: Small, 26 cm wide, 22 deep, 18 tall" */
const Heading = ({
  label,
  value,
  measure,
}: {
  label: string;
  value?: string;
  measure?: string;
}) => {
  const said = [value, measure].filter(Boolean).join(", ");
  return (
    <p aria-live="polite" className="text-[15px] font-semibold">
      {label}
      {said ? (
        <>
          : <span className="font-normal text-muted-foreground">{said}</span>
        </>
      ) : null}
    </p>
  );
};

/** The colour picked, as a colour that can be drawn with. */
export function usePickedHex(variant: ProductVariant) {
  const hydrated = useHydrated();
  const { colourOption, pickedColour } = variant;
  if (!colourOption || !pickedColour) return null;
  return resolveColorSwatch(
    pickedColour,
    findSwatchHex(colourOption.optionSwatches, pickedColour),
    hydrated,
  );
}

export function ColourPicker({
  product,
  variant,
}: {
  product: Product;
  variant: ProductVariant;
}) {
  // The CSS-name fallback for a colour with no hex only runs after
  // hydration, so the server and the first client pass agree.
  const hydrated = useHydrated();
  const { colourOption, picks, pick, pickedColour } = variant;
  if (!colourOption) return null;
  const label = optionLabel(colourOption.name);

  return (
    <div>
      <Heading label={label} value={shown(pickedColour)} />
      <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-2.5">
        {colourOption.options.map((value) => {
          const on = normOption(pickedColour) === normOption(value);
          const out =
            optionStock(product.variations, picks, colourOption.name, value) ===
            "out";
          return (
            <button
              key={value}
              type="button"
              title={out ? `${shown(value)}, sold out` : shown(value)}
              aria-label={out ? `${shown(value)}, sold out` : shown(value)}
              aria-pressed={on}
              onClick={() => pick(colourOption.name, value)}
              className={cn(
                "relative size-9 cursor-pointer lg:size-8 overflow-hidden rounded-full ring-1 ring-foreground/25 ring-inset",
                on && "outline-2 outline-offset-3 outline-foreground",
              )}
              style={{
                backgroundColor: resolveColorSwatch(
                  value,
                  findSwatchHex(colourOption.optionSwatches, value),
                  hydrated,
                ),
              }}
            >
              {/* A line through it, not a paler colour: that would only
                  look like another shade. */}
              {out ? (
                <span
                  aria-hidden
                  className="absolute top-1/2 -left-1 h-0.5 w-[125%] -rotate-45 bg-white outline-1 outline-foreground/60"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const optionButton = (on: boolean, out: boolean) =>
  cn(
    "relative flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xs border px-4.5 py-1.5 text-center text-[15px] leading-tight font-semibold transition-colors",
    on
      ? "border-foreground bg-foreground text-background"
      : "border-foreground/25 hover:border-foreground",
    out && !on && "font-medium text-muted-foreground",
    // A line through what is sold out. It can still be picked, which is
    // how the shopper sees what is in stock instead.
    out &&
      "after:absolute after:inset-0 after:bg-[linear-gradient(to_top_right,transparent_calc(50%-.5px),currentColor_calc(50%-.5px)_calc(50%+.5px),transparent_calc(50%+.5px))] after:opacity-35 after:content-['']",
  );

/** Any other choice there is: how many tiers, which scent. */
export function ChoicePicker({
  product,
  variant,
  name,
  values,
  noteOf,
  labelOf = shown,
}: {
  product: Product;
  variant: ProductVariant;
  name: string;
  values: string[];
  noteOf?: (value: string) => string | null;
  labelOf?: (value: string) => string;
}) {
  const { picks, pick, options } = variant;
  const swatches = options.find((o) => o.name === name)?.optionSwatches;
  return (
    <div role="group" aria-label={optionLabel(name)} className="mt-2 flex flex-wrap gap-2">
      {values.map((value) => {
        const on = normOption(picks[name]) === normOption(value);
        const out = optionStock(product.variations, picks, name, value) === "out";
        const dot = findSwatchHex(swatches, value);
        const note = out ? "Sold out" : noteOf?.(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={on}
            onClick={() => pick(name, value)}
            className={optionButton(on, out)}
          >
            <span className="flex items-center gap-2">
              {dot ? (
                <span
                  aria-hidden
                  className="size-3.5 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: dot }}
                />
              ) : null}
              {labelOf(value)}
            </span>
            {note ? (
              <span
                className={cn(
                  "mt-0.5 text-[12.5px] font-normal",
                  !on && "text-muted-foreground",
                )}
              >
                {note}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Pixels to a centimetre at most, and the tallest a drawing may be: any
 *  more pushes the button off a laptop's first screen. */
const LARGEST = 2.3;
const TALLEST = 118;

/**
 * The size part of the panel. Every size measured: each is drawn to scale
 * beside the others. Some not measured: they are named on buttons. One
 * size and no measurements: there is nothing to say, so nothing is shown.
 */
export function SizePicker({
  product,
  variant,
  sizes,
  hex,
  priceOf,
}: {
  product: Product;
  variant: ProductVariant;
  sizes: ProductSize[];
  hex: string | null;
  /** A price as the shop writes it, or null when prices aren't shown. */
  priceOf: (price: number) => string | null;
}) {
  const { picks, pick, image } = variant;
  const option = sizeOptionOf(product);
  if (!sizes.length) return null;

  const drawn = canDraw(product, sizes);
  const photos = photosToCut(product, image);
  const measures = sizes.flatMap((s) => (s.measure ? [s.measure] : []));

  if (!option || sizes.length === 1) {
    const [size] = sizes;
    // "18 by 18 inches" needs no name of its own beside it.
    const named = size.name && !/^\d/.test(size.name) ? size.name : undefined;
    if (!size.measure) return <Heading label="Size" value={named} />;
    return (
      <div>
        <Heading
          label="Size"
          value={named}
          measure={size.measure.sentence}
        />
        {drawn ? (
          <div className="@container mt-2">
            <div
              className="w-fit"
              style={
                {
                  "--s": scaleFor(measures, { gap: 0, largest: LARGEST, tallest: TALLEST }),
                } as React.CSSProperties
              }
            >
              <SizeDrawing
                product={product}
                measure={size.measure}
                photos={photos}
                hex={hex}
              />
              <Tape on />
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  const label = optionLabel(option.name);
  const picked = sizes.find(
    (s) => normOption(s.value) === normOption(picks[option.name]),
  );
  /** What each size costs, with the other picks as they are. */
  const note = (value: string) => {
    const v = findVariation(product.variations, {
      ...picks,
      [option.name]: value,
    });
    const amount = Number(
      (v?.on_sale && v.sale_price) || v?.regular_price || v?.price || 0,
    );
    return amount ? priceOf(amount) : null;
  };

  if (!drawn) {
    const notes = sizes.map((s) => note(s.value));
    const differ = new Set(notes.filter(Boolean)).size > 1;
    return (
      <div>
        <Heading
          label={label}
          value={picked?.name}
          measure={picked?.measure?.sentence}
        />
        <ChoicePicker
          product={product}
          variant={variant}
          name={option.name}
          values={sizes.map((s) => s.value)}
          labelOf={(value) =>
            shown(sizes.find((s) => s.value === value)?.name ?? value)
          }
          noteOf={differ ? note : undefined}
        />
      </div>
    );
  }

  return (
    <div>
      <Heading
        label={label}
        value={picked && !/^\d/.test(picked.name) ? shown(picked.name) : undefined}
        measure={picked?.measure?.sentence}
      />
      <div className="@container mt-2">
        <div
          role="group"
          aria-label={`${label}, drawn to scale`}
          className="flex flex-wrap items-end gap-x-[max(0.75rem,calc(var(--s)*4.5))] gap-y-4"
          style={
            {
              "--s": scaleFor(measures, { gap: 4.5, largest: LARGEST, tallest: TALLEST }),
            } as React.CSSProperties
          }
        >
          {sizes.map((size) => {
            const on = size === picked;
            const out =
              optionStock(product.variations, picks, option.name, size.value) ===
              "out";
            const cost = out ? "Sold out" : note(size.value);
            return (
              <button
                key={size.value}
                type="button"
                aria-pressed={on}
                aria-label={[shown(size.name), size.measure!.sentence, cost]
                  .filter(Boolean)
                  .join(", ")}
                onClick={() => pick(option.name, size.value)}
                className={cn(
                  "group flex cursor-pointer flex-col items-center justify-end text-center text-[13px] leading-tight md:text-[14.5px]",
                )}
              >
                <span
                  className={cn(
                    "block transition-opacity",
                    out && !on && "opacity-60 group-hover:opacity-100",
                  )}
                >
                  <SizeDrawing
                    product={product}
                    measure={size.measure as Measure}
                    photos={photos}
                    hex={hex}
                  />
                </span>
                <Tape on={on} />
                <span className="font-semibold">{shown(size.name)}</span>
                {cost ? (
                  <span className="mt-0.5 text-xs text-muted-foreground md:text-[13px]">
                    {cost}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
