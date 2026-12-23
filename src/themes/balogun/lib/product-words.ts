import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  optionLabel,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { sortSizes } from "../../adire/lib/sizes";

/** Longer than this and a list of values no longer fits under a name. */
const FITS = 26;

/** Letter sizes and numbers come back in a new order; words stay put. */
const isRange = (values: string[]) => sortSizes(values) !== values;

/**
 * What else a product comes in, in a few words for its card: "XS to XL",
 * "40 to 46", "Oak, walnut", "5 scents". Colours are shown as dots.
 */
export function comesIn(product?: Product): string | null {
  const option = pickableOptions(product?.attributes).find(
    (a) => !isColourOption(a.name) && a.options.length > 1,
  );
  if (!option) return null;
  const values = sortSizes(option.options);
  if (isRange(option.options)) return `${values[0]} to ${values.at(-1)}`;
  const list = values.join(", ");
  return list.length <= FITS
    ? list
    : `${values.length} choices of ${optionLabel(option.name).toLowerCase()}`;
}

/** "20% off", from the two prices, or null when it isn't on sale. */
export function percentOff(p: {
  onSale?: boolean;
  regularPrice?: string | null;
  salePrice?: string | null;
}): string | null {
  const was = Number.parseFloat(p.regularPrice ?? "");
  const now = Number.parseFloat(p.salePrice ?? "");
  if (!p.onSale || !(was > 0) || !(now > 0) || now >= was) return null;
  const off = Math.round((1 - now / was) * 100);
  return off > 0 ? `${off}% off` : null;
}
