"use client";

import { useLinkedProductsQuery } from "@/features/Products/hooks/use-upsell-products";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";

interface CompleteTheLookProps {
  productId: string;
}

/** lsahome's "Complete the Look" cross-sell rail — wraps the shared
 * useLinkedProductsQuery hook (cross_sell link type) with lsahome's own
 * ProductRail, already demo-matched from prior work this session. */
export function CompleteTheLook({ productId }: CompleteTheLookProps) {
  const { data: products = [], isLoading } = useLinkedProductsQuery(
    productId,
    "cross_sell",
    true,
  );

  if (!isLoading && products.length === 0) return null;
  if (isLoading) return null;

  return (
    <ProductRail
      eyebrow="Complete the Look"
      title="Curated Pieces That Pair Beautifully"
      products={products}
      cardsPerRow={3}
      sectionClassName="w-[95%] mx-auto max-w-[88rem] py-14 md:py-20"
    />
  );
}
