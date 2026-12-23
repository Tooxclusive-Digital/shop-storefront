"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/features/Products/types/products";
import {
  findVariation,
  normOption,
  optionLabel,
  optionOf,
  optionStock,
  pickableOptions,
  pickedAttributes,
  splitOptions,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { sortSizes } from "../lib/sizes";
import { useAddToBag } from "./use-add-to-bag";

/** More values than this don't fit on a card. */
const MAX_VALUES = 10;

/** A product a card can sell without opening its page. */
export function canQuickAdd(product?: Product | null) {
  const options = pickableOptions(product?.attributes);
  return (
    !!product &&
    product.type !== "bundle" &&
    options.length <= 2 &&
    options.every((o) => o.options.length <= MAX_VALUES)
  );
}

/**
 * The white panel over a card's photo: one choice at a time, colour
 * first, and the last one puts it in the bag. Nothing is ever chosen for
 * the shopper.
 */
export function QuickAdd({ product }: { product: Product }) {
  const [picks, setPicks] = useState<Picks>({});
  const { add, adding } = useAddToBag();

  const options = pickableOptions(product.attributes);
  const { colour, others } = splitOptions(options);
  const steps = colour ? [colour, ...others] : others;
  const step = steps.find((o) => !picks[o.name]);

  const pick = async (name: string, value: string) => {
    const next = { ...picks, [name]: value };
    if (steps.some((o) => !next[o.name])) {
      setPicks(next);
      return;
    }
    const variation = findVariation(product.variations, next);
    if (variation)
      await add(product, variation, pickedAttributes(options, next));
    setPicks({});
  };

  const panel =
    "rounded-[var(--radius)] bg-background text-foreground shadow-sm";

  if (!step) {
    return (
      <button
        type="button"
        disabled={adding}
        onClick={() => add(product)}
        className={`${panel} h-12 w-full cursor-pointer text-[16px] font-medium hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:opacity-60`}
      >
        {adding ? "Adding" : "Add to bag"}
      </button>
    );
  }

  const isColour = step === colour;
  const label = optionLabel(step.name).toLowerCase();
  const values = isColour ? step.options : sortSizes(step.options);
  const last = steps.every((o) => o === step || picks[o.name]);

  return (
    <div className={`${panel} px-2.5 pt-2 pb-1.5`}>
      <p className="px-1.5 text-[15px] text-muted-foreground">
        {last ? `Pick a ${label} to add` : `Pick a ${label}`}
      </p>
      <div className="flex flex-wrap gap-x-0.5">
        {values.map((value) => {
          const out =
            optionStock(product.variations, picks, step.name, value) === "out";
          const photo = isColour
            ? product.variations?.find(
                (v) => optionOf(v, step.name) === normOption(value),
              )?.image?.src
            : undefined;
          return (
            <button
              key={value}
              type="button"
              disabled={out || adding}
              aria-label={out ? `${value}, sold out` : value}
              title={isColour ? value : undefined}
              onClick={() => pick(step.name, value)}
              className="h-10 min-w-11 cursor-pointer rounded-[var(--radius)] px-1.5 text-[16px] font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through disabled:opacity-60"
            >
              {photo ? (
                <Image
                  src={photo}
                  alt=""
                  width={56}
                  height={64}
                  className="mx-auto h-8 w-7 rounded-[1px] object-cover object-[50%_20%]"
                />
              ) : (
                value
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
