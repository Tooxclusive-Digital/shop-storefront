"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { Product } from "@/features/Products/types/products";
import { pickableOptions } from "@/features/Products/lib/variant-options";
import { useAddToBag } from "@/themes/adire/product/use-add-to-bag";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppSelector } from "@/store/hooks";

/**
 * A product card's button. It adds the product to the basket, or opens the
 * product's page when there is something to choose first, the shop sells by
 * quote, or prices are hidden. Sold out, it only says so.
 */
export function AddToBasket({
  product,
  className,
  icon,
}: {
  product: Product;
  className: string;
  /** Shown in place of the words, which stay for screen readers. */
  icon?: ReactNode;
}) {
  const { add, adding } = useAddToBag();
  const { canSee } = useCanSeePrice();
  const byQuote = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context === "QUOTE",
  );

  if (!isProductInStock(product)) {
    return icon ? null : (
      <button type="button" disabled className={className}>
        Sold out
      </button>
    );
  }

  const choose =
    product.type === "bundle" || pickableOptions(product.attributes).length > 0;
  if (byQuote || !canSee || choose) {
    const words = choose && !byQuote && canSee ? "Choose options" : "View";
    return (
      <Link
        href={`/products/${product.slug}`}
        aria-label={`${words}: ${product.name}`}
        className={className}
      >
        {icon ?? words}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={adding}
      onClick={() => add(product)}
      aria-label={`Add ${product.name} to basket`}
      className={className}
    >
      {icon ?? (adding ? "Adding" : "Add to basket")}
    </button>
  );
}
