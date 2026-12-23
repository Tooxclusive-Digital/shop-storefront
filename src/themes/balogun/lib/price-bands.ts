import type { Product } from "@/features/Products/types/products";
import { priceNow } from "../../adire/lib/price";

export type PriceBand = {
  /** Null for the cheapest band. */
  min: number | null;
  /** Null for the dearest. */
  max: number | null;
  products: Product[];
};

const NICE = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10];

/** The nearest amount someone would say out loud: 14,300 becomes 15,000. */
function nice(n: number) {
  const unit = 10 ** Math.floor(Math.log10(n));
  return (
    unit *
    NICE.reduce((best, x) =>
      Math.abs(x - n / unit) < Math.abs(best - n / unit) ? x : best,
    )
  );
}

/** Where to split a shop's prices so each part has something in it. */
function splits(prices: number[]) {
  const sorted = [...prices].sort((a, b) => a - b);
  const at = (part: number) => sorted[Math.floor(sorted.length * part)];
  return [at(0.25), at(0.55), at(0.8)].map(nice);
}

/**
 * Products in up to four groups by price. The merchant's own amounts, or
 * ones worked out from the prices when none are set. A group with nothing
 * in it is left out.
 */
export function priceBands(
  products: Product[],
  steps: number[] | undefined,
  each: number,
): PriceBand[] {
  const priced = products
    .map((product) => ({ product, price: priceNow(product) }))
    .filter((p) => p.price > 0);
  if (priced.length < 4) return [];

  const own = (steps ?? []).map(Number).filter((n) => n > 0);
  const edges = [
    ...new Set(own.length ? own : splits(priced.map((p) => p.price))),
  ]
    .sort((a, b) => a - b)
    .slice(0, 5);

  const bands = [null, ...edges].map((min, i) => {
    const max = edges[i] ?? null;
    return {
      min,
      max,
      products: priced
        .filter(
          ({ price }) =>
            (min == null || price >= min) && (max == null || price < max),
        )
        .slice(0, each)
        .map((p) => p.product),
    };
  });
  const filled = bands.filter((b) => b.products.length);
  return filled.length > 1 ? filled : [];
}
