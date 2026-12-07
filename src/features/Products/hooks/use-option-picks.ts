"use client";

import { useMemo, useState } from "react";
import {
  normOption,
  pickableOptions,
  splitOptions,
  type OptionAttribute,
  type Picks,
} from "@/features/Products/lib/variant-options";

/**
 * A product page's option picks, by option name, each starting on its
 * first value. The colour can be held by the page instead (the gallery
 * follows it): pass `colour` with an `onChange` and picks of the colour
 * option go there. `initial` starts some options elsewhere, as if picked
 * (a link to one variant); it's read once, when the page opens.
 */
export function useOptionPicks<A extends OptionAttribute>(
  attributes: A[] | null | undefined,
  colour?: { value?: string | null; onChange?: (value: string) => void },
  initial?: Picks,
) {
  const options = useMemo(() => pickableOptions(attributes), [attributes]);
  const { colour: colourOption, others } = useMemo(
    () => splitOptions(options),
    [options],
  );
  const [chosen, setChosen] = useState<Picks>(() => initial ?? {});
  const colourHeld = !!colour?.onChange;

  const picks = useMemo(() => {
    const out: Picks = {};
    for (const a of options) {
      const wanted =
        colourHeld && a === colourOption ? colour?.value : chosen[a.name];
      // A value this product doesn't have (left over from another
      // product, or a stale colour) falls back to the first one.
      const valid = a.options.find((o) => normOption(o) === normOption(wanted));
      out[a.name] = valid ?? a.options[0] ?? null;
    }
    return out;
  }, [options, colourOption, colourHeld, colour?.value, chosen]);

  const pick = (name: string, value: string) => {
    if (colourHeld && colourOption && name === colourOption.name) {
      colour?.onChange?.(value);
      return;
    }
    setChosen((prev) => ({ ...prev, [name]: value }));
  };

  return {
    /** Whether the shopper has picked anything yet. Every option starts on
     *  its first value, so `picks` alone can't tell a choice from that
     *  default. */
    touched: Object.keys(chosen).length > 0 || (colourHeld && !!colour?.value),
    /** Every option, in the product's order. */
    options,
    /** The option shown as swatches, if any. */
    colourOption,
    /** The options shown as buttons. */
    others,
    picks,
    pick,
    pickedColour: colourOption ? (picks[colourOption.name] ?? null) : null,
  };
}
