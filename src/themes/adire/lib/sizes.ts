import { normOption } from "@/features/Products/lib/variant-options";

const LETTERS = [
  "xxs",
  "xs",
  "s",
  "m",
  "l",
  "xl",
  "xxl",
  "2xl",
  "xxxl",
  "3xl",
  "4xl",
  "5xl",
];

/**
 * Sizes from small to large. The backend sends an option's values in no
 * set order ("L, M, XL, XXL"). Anything that is neither a letter size nor
 * a number keeps the order it came in.
 */
export function sortSizes(values: string[]): string[] {
  const rank = (v: string) => LETTERS.indexOf(normOption(v));
  if (values.every((v) => rank(v) >= 0))
    return [...values].sort((a, b) => rank(a) - rank(b));

  const first = (v: string) => Number.parseFloat(v);
  if (values.every((v) => Number.isFinite(first(v))))
    return [...values].sort((a, b) => first(a) - first(b));

  return values;
}
