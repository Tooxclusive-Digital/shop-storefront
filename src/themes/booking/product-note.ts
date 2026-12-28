import type { Product } from "@/features/Products/types/products";

/** The most a line under a product's name can hold. */
const FITS = 48;

/**
 * A product's description when it is one short line ("Goes with a silk
 * press"), for under its name. A longer one is left to the product's page.
 */
export function productNote(product: Product): string | null {
  const text = (product.short_description || product.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|\s+/g, " ")
    .trim();
  return text && text.length <= FITS ? text.replace(/\.$/, "") : null;
}
