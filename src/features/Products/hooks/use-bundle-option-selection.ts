"use client";

import { useMemo, useState } from "react";
import type {
  WooAttribute,
  WooVariation,
} from "@/features/Products/types/products";

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

export const isColourOption = (name: string) => {
  const n = norm(name);
  return n.includes("color") || n.includes("colour");
};

export type OptionState = "in" | "out" | "unavailable";

type Picks = Record<string, string | null>;

const optionOf = (v: WooVariation, name: string) =>
  norm(v.attributes?.find((a) => norm(a.name) === norm(name))?.option);

// Unpicked options (null) match anything.
const matches = (v: WooVariation, picks: Picks) =>
  Object.entries(picks).every(([name, value]) => {
    if (!value) return true;
    return optionOf(v, name) === norm(value);
  });

const isOut = (v: WooVariation) => v.stock_status === "outofstock";

/**
 * Option picking for one bundle component, by option NAME — whatever the
 * merchant called it (Size, Flavour, Scent, Option 1) — rather than a fixed
 * list of known names, which left any other option with no picker at all.
 *
 * Only an option with a single value, and colour, start picked: a colour
 * swatch is visible at a glance, while a size nobody chose is how the
 * wrong size gets shipped. And a combination with no variant resolves to
 * no variant — never quietly to the first one.
 */
export function useBundleOptionSelection(
  attributes: WooAttribute[] | undefined,
  variations: WooVariation[] | undefined,
) {
  const vars = useMemo(() => variations ?? [], [variations]);

  const pickers = useMemo(
    () =>
      (attributes ?? []).filter(
        (a) => a.variation !== false && (a.options?.length ?? 0) > 0,
      ),
    [attributes],
  );

  const [picks, setPicks] = useState<Picks>(() => {
    const initial: Picks = {};
    for (const a of pickers) {
      if (a.options.length === 1) {
        initial[a.name] = a.options[0];
      } else if (isColourOption(a.name)) {
        // The first colour that's actually in stock, when there is one.
        initial[a.name] =
          a.options.find((opt) =>
            vars.some(
              (v) => optionOf(v, a.name) === norm(opt) && !isOut(v),
            ),
          ) ?? a.options[0];
      } else {
        initial[a.name] = null;
      }
    }
    return initial;
  });

  const missing = pickers.filter((a) => !picks[a.name]).map((a) => a.name);

  const activeVariation = useMemo<WooVariation | null>(() => {
    if (!vars.length) return null;
    // A product without options is its one variant.
    if (!pickers.length) return vars[0];
    if (missing.length) return null;
    return vars.find((v) => matches(v, picks)) ?? null;
  }, [vars, pickers.length, missing.length, picks]);

  /** Whether choosing `option` for `name` next to the other picks gives a variant, and whether it's in stock. */
  const optionState = (name: string, option: string): OptionState => {
    const candidates = vars.filter((v) =>
      matches(v, { ...picks, [name]: option }),
    );
    if (!candidates.length) return "unavailable";
    return candidates.every(isOut) ? "out" : "in";
  };

  const select = (name: string, option: string) => {
    setPicks((prev) => {
      const next = { ...prev, [name]: option };
      if (vars.some((v) => matches(v, next))) return next;
      // The new pick rules out the others (White doesn't come in M):
      // keep it, and clear the rest to be chosen again.
      const reset: Picks = {};
      for (const a of pickers) {
        reset[a.name] =
          a.name === name
            ? option
            : a.options.length === 1
              ? a.options[0]
              : null;
      }
      return reset;
    });
  };

  /** The picture for the current picks: the variant's own, else the colour's. */
  const image = useMemo(() => {
    if (activeVariation?.image?.src) return activeVariation.image.src;
    for (const a of pickers) {
      const value = picks[a.name];
      if (!value) continue;
      const tagged = a.optionImages?.find((o) => norm(o.value) === norm(value));
      if (tagged?.images[0]?.src) return tagged.images[0].src;
      const variantWithPhoto = vars.find(
        (v) => optionOf(v, a.name) === norm(value) && v.image?.src,
      );
      if (variantWithPhoto?.image?.src) return variantWithPhoto.image.src;
    }
    return null;
  }, [activeVariation, pickers, picks, vars]);

  return {
    pickers,
    picks,
    missing,
    activeVariation,
    image,
    optionState,
    select,
  };
}
