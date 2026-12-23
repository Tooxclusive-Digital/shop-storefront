"use client";

import { useId } from "react";
import Image from "next/image";
import type { WooAttribute } from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionLabel,
} from "@/features/Products/lib/variant-options";
import { findSwatchHex } from "@/shared/constants/product-colors";
import { shadeOf } from "../../adire/lib/category-filters";
import { sortSizes } from "../../adire/lib/sizes";
import { onArrows } from "../../adire/product-page/option-picker";
import type { Buying } from "../../adire/product-page/use-buying";
import { photoCorners } from "../lib/styles";

const choice = `cursor-pointer border bg-background text-[15px] leading-tight font-semibold text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${photoCorners}`;

const outLook =
  "border-dashed border-foreground/35 text-muted-foreground line-through";
const inLook = "border-foreground/35 hover:border-foreground";

/** The colour itself, or a small piece of the photo of a print. */
function Swatch({ hex, photo }: { hex: string | null; photo: string | null }) {
  if (!hex && !photo) return null;
  return (
    <span
      aria-hidden
      className="relative size-5 shrink-0 overflow-hidden rounded-full bg-secondary ring-1 ring-foreground/25 ring-inset"
      style={hex ? { backgroundColor: hex } : undefined}
    >
      {!hex && photo ? (
        <Image
          src={photo}
          alt=""
          fill
          sizes="100px"
          className="origin-[50%_62%] scale-[4.5] object-cover"
        />
      ) : null}
    </span>
  );
}

/** What an option needs to know: what is picked, and what can be. */
export type Choosing = Pick<
  Buying,
  "picks" | "pick" | "asked" | "soldOut" | "photoOf"
>;

export function Option({
  option,
  buying,
  aside,
  named,
}: {
  option: Pick<WooAttribute, "name" | "options" | "optionSwatches">;
  buying: Choosing;
  /** A link under the values, such as the size guide. */
  aside?: React.ReactNode;
  /** Name it on a phone too, where a colour or a size speaks for itself. */
  named?: boolean;
}) {
  const id = useId();
  const colour = isColourOption(option.name);
  const values = colour ? option.options : sortSizes(option.options);
  const value = buying.picks[option.name];
  const label = optionLabel(option.name);
  const unset = buying.asked && !value;
  const short = values.every((v) => v.length <= 4);
  const plain = colour || /size/i.test(option.name);

  const layout = colour
    ? "grid grid-cols-2 gap-2"
    : short
      ? "grid gap-2"
      : "flex flex-wrap gap-2";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-[16px]">
        <p
          id={id}
          className={plain && !named && !unset ? "max-lg:sr-only" : ""}
        >
          <span className="font-bold">{label}</span>{" "}
          {value ? (
            value
          ) : unset ? (
            <span className="text-destructive">
              Choose a {label.toLowerCase()}
            </span>
          ) : null}
        </p>
        {aside ? <div className="max-lg:hidden">{aside}</div> : null}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={id}
        aria-invalid={unset || undefined}
        onKeyDown={onArrows}
        className={`${layout} ${plain && !named && !unset ? "lg:mt-2" : "mt-2"}`}
        style={
          short && !colour
            ? {
                gridTemplateColumns: `repeat(${Math.max(4, Math.min(5, values.length))}, minmax(0, 1fr))`,
              }
            : undefined
        }
      >
        {values.map((v, i) => {
          const on = normOption(v) === normOption(value);
          const out = buying.soldOut(option.name, v);
          const common = {
            type: "button" as const,
            role: "radio",
            "aria-checked": on,
            "aria-label": out ? `${v}, sold out` : v,
            tabIndex: on || (!value && i === 0) ? 0 : -1,
            onClick: () => buying.pick(option.name, v),
          };
          return colour ? (
            <button
              key={v}
              {...common}
              className={`flex min-h-[46px] min-w-0 items-center gap-2.5 px-3.5 py-1.5 text-left aria-checked:border-(color:--brand-ink) aria-checked:ring-1 aria-checked:ring-(color:--brand-ink) aria-checked:ring-inset dark:aria-checked:border-foreground dark:aria-checked:ring-foreground ${choice} ${out ? outLook : inLook}`}
            >
              <Swatch
                hex={
                  shadeOf(v, findSwatchHex(option.optionSwatches, v)) ?? null
                }
                photo={buying.photoOf(option.name, v)}
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">{v}</span>
            </button>
          ) : (
            <button
              key={v}
              {...common}
              className={`min-h-[46px] min-w-14 px-3 py-1.5 aria-checked:border-(color:--brand-ink) aria-checked:bg-primary aria-checked:text-primary-foreground ${choice} ${out ? outLook : inLook}`}
            >
              {v}
            </button>
          );
        })}
      </div>
      {aside ? <div className="mt-2 lg:hidden">{aside}</div> : null}
    </div>
  );
}

/** Everything to choose about a product: colours by name, sizes, the rest. */
export function Options({
  buying,
  aside,
  named,
}: {
  buying: Buying;
  /** What to put beside an option, by its name. */
  aside?: (name: string) => React.ReactNode;
  named?: boolean;
}) {
  if (!buying.options.length) return null;
  return (
    <div className="flex flex-col gap-3.5 lg:gap-5">
      {buying.options.map((option) => (
        <Option
          key={option.name}
          option={option}
          buying={buying}
          aside={aside?.(option.name)}
          named={named}
        />
      ))}
    </div>
  );
}

/**
 * Why it can't be bought as picked, or how few are left. All of it being
 * sold out is said beside the price and on the button already.
 */
export function StockLine({ buying }: { buying: Buying }) {
  if (!buying.exists)
    return (
      <p className="font-semibold text-destructive">
        It does not come in that combination. Try another.
      </p>
    );
  if (!buying.inStock && !buying.quotes)
    return buying.soldOutValue ? (
      <p className="font-semibold text-destructive">
        {buying.soldOutValue} is sold out
      </p>
    ) : null;
  if (buying.left !== null && buying.left > 0 && buying.left <= 5)
    return <p className="font-semibold">Only {buying.left} left</p>;
  return null;
}
