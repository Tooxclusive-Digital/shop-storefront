import type { Product } from "@/features/Products/types/products";
import type { StorefrontService } from "@/features/Services/types/services";
import { pickableOptions } from "@/features/Products/lib/variant-options";
import { isProductInStock } from "@/shared/utils/product-stock";

const priceOf = (product: Product) => {
  const p = product.variations?.[0] ?? product;
  return Number(p.sale_price || p.regular_price || p.price || 0);
};

/** Can be added from a button: in stock, priced and with nothing to choose. */
export const canGoWithBooking = (product: Product) =>
  product.type !== "bundle" &&
  !pickableOptions(product.attributes).length &&
  isProductInStock(product) &&
  priceOf(product) > 0;

/**
 * The service and its products together, in the shop's currency. Null when
 * the service has no one price.
 */
export function lookTotal(
  service: StorefrontService,
  products: Product[],
): number | null {
  if (service.pricingType !== "flat" || service.priceMinor === null)
    return null;
  return products.reduce(
    (sum, p) => sum + priceOf(p) * Math.max(1, p.moq ?? 1),
    service.priceMinor / 100,
  );
}

/** "Book with all three", or how many when some are left out. */
export function withWords(products: Product[], shown: number): string {
  const n = products.length;
  if (n === 1) return `Book with ${products[0].name}`;
  if (n < shown) return `Book with ${n} products`;
  return `Book with ${["both", "all three", "all four"][n - 2] ?? `all ${n}`}`;
}
