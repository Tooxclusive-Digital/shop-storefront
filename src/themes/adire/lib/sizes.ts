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

/** Where a value stands: letter sizes, then numbers, then words. */
function place(label: string): [number, number] {
  const letters = label
    .split(/\s*[/-]\s*/)
    .map((v) => LETTERS.indexOf(normOption(v)));
  // "S/M" goes between S and M.
  if (letters.every((n) => n >= 0))
    return [0, letters.reduce((sum, n) => sum + n, 0) / letters.length];
  const number = Number.parseFloat(label);
  return Number.isFinite(number) ? [1, number] : [2, 0];
}

/**
 * One option's values gathered from many products, in an order a shopper
 * can scan: XS to XXL, 36 to 46, 50 ml to 250 ml, and words by name.
 */
export function sortValues<T>(values: T[], label: (value: T) => string): T[] {
  return values
    .map((value) => ({ value, at: place(label(value)) }))
    .sort(
      (a, b) =>
        a.at[0] - b.at[0] ||
        a.at[1] - b.at[1] ||
        label(a.value).localeCompare(label(b.value)),
    )
    .map((v) => v.value);
}

/**
 * Whether something in this size suits a shopper who picked any of these:
 * "S/M" suits an S and an M, and "S-L" everything from S to L.
 */
export function fitsAny(label: string, picked: string[]): boolean {
  const size = normOption(label);
  if (picked.includes(size)) return true;
  const parts = size.split(/\s*[/-]\s*/).map((v) => LETTERS.indexOf(v));
  if (parts.length < 2 || parts.some((n) => n < 0)) return false;
  const from = Math.min(...parts);
  const to = Math.max(...parts);
  return picked.some((p) => {
    const at = LETTERS.indexOf(p);
    return size.includes("-") ? at >= from && at <= to : parts.includes(at);
  });
}
