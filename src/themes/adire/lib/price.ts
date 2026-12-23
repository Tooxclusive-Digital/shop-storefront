import type { Product, WooVariation } from "@/features/Products/types/products";

/** The first amount in a price, which can be a range ("9000 - 12000"). */
const amount = (price?: string | null) => {
  const n = Number.parseFloat(String(price ?? ""));
  return Number.isFinite(n) ? n : 0;
};

/** What a product, or the variation picked, sells for now. */
export const priceNow = (p: Product | WooVariation) =>
  amount(p.sale_price) || amount(p.regular_price) || amount(p.price);
