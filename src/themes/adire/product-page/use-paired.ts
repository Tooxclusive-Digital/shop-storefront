"use client";

import { useQueries } from "@tanstack/react-query";
import { useLinkedProductsQuery } from "@/features/Products/hooks/use-upsell-products";
import type { Product } from "@/features/Products/types/products";

const MOST = 8;

/**
 * The products the shop pairs with this one, in its order. The list itself
 * only names them, so each is looked up for its photos, options and stock.
 * They arrive together, to not move each other about.
 */
export function usePaired(productId: string): Product[] {
  const { data: linked = [] } = useLinkedProductsQuery(
    productId,
    "cross_sell",
    true,
  );
  return useQueries({
    queries: linked
      .filter((p) => p?.slug)
      .slice(0, MOST)
      .map(({ slug }) => ({
        queryKey: ["product", slug],
        queryFn: async (): Promise<Product | null> => {
          const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
          return res.ok ? ((await res.json()) as Product) : null;
        },
        staleTime: 5 * 60 * 1000,
      })),
    combine: (all) =>
      all.some((q) => q.isPending)
        ? []
        : all.map((q) => q.data).filter((p) => p != null),
  });
}
