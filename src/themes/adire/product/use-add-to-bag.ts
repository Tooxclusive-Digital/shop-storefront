"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Product, WooVariation } from "@/features/Products/types/products";
import { pickableOptions } from "@/features/Products/lib/variant-options";
import { addToCartAndSync } from "@/store/cart-sync-thunk";
import { useAppDispatch } from "@/store/hooks";

const priceOf = (p: {
  sale_price?: string | null;
  regular_price?: string | null;
  price?: string | null;
}) => Number(p.sale_price || p.regular_price || p.price || 0);

const stockOf = (p?: {
  manage_stock?: boolean;
  stock_quantity?: number | null;
}) => (p?.manage_stock ? Number(p.stock_quantity ?? 0) : null);

/**
 * Puts a product in the bag from a card, a look or a feature. Pass the
 * variation the shopper picked; a product with nothing to pick needs none.
 * One that turns out to need a choice, and any bundle, opens its own page
 * instead: nothing is ever picked for the shopper.
 */
export function useAddToBag() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const add = async (
    product: Product,
    variation?: WooVariation | null,
    attributes?: Record<string, string>,
    /** How many; the fewest the shop sells at once by default. */
    quantity?: number,
    /** Leave the bag closed, for going straight on to somewhere else. */
    quiet?: boolean,
  ): Promise<boolean> => {
    setAdding(true);
    try {
      let full = product;
      if (!variation) {
        // Lists don't say whether a product is a bundle, and some leave
        // out its options.
        const res = await fetch(
          `/api/products/${encodeURIComponent(product.slug)}`,
        );
        if (!res.ok) throw new Error("Unable to add this");
        full = (await res.json()) as Product;
        if (
          full.type === "bundle" ||
          pickableOptions(full.attributes).length > 0
        ) {
          router.push(`/products/${full.slug}`);
          return false;
        }
      }

      const line = variation ?? full.variations?.[0] ?? null;
      const action = await dispatch(
        addToCartAndSync({
          slug: full.slug,
          variantId: line ? String(line.id) : null,
          quantity: quantity ?? Math.max(1, full.moq ?? 1),
          name: full.name,
          image: line?.image?.src ?? full.images?.[0]?.src ?? null,
          unitPrice: priceOf(line ?? full),
          maxQty: stockOf(line ?? full),
          attributes,
          quiet,
        }),
      );

      if (addToCartAndSync.rejected.match(action)) {
        const failed = action.payload as { message?: string } | undefined;
        throw new Error(
          failed?.message ?? action.error?.message ?? "Unable to add this",
        );
      }
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to add this");
      return false;
    } finally {
      setAdding(false);
    }
  };

  return { add, adding };
}
