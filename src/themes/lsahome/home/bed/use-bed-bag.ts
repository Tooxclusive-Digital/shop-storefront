"use client";

import { useState } from "react";
import { toast } from "sonner";
import { addToCartAndSync } from "@/store/cart-sync-thunk";
import { useAppDispatch } from "@/store/hooks";
import { picksOf, type BedProduct, type BedVariant } from "./bed-product";

export type BedLineItem = {
  product: BedProduct;
  variant: BedVariant;
  quantity: number;
  image?: string | null;
};

/** Puts several items in the bag from one button, one after the other. */
export function useBedBag() {
  const dispatch = useAppDispatch();
  const [adding, setAdding] = useState(false);

  const addAll = async (lines: BedLineItem[]) => {
    setAdding(true);
    try {
      for (const [
        i,
        { product, variant, quantity, image },
      ] of lines.entries()) {
        const action = await dispatch(
          addToCartAndSync({
            slug: product.slug,
            variantId: variant.id,
            quantity,
            name: product.name,
            image: variant.image ?? product.image ?? image ?? null,
            unitPrice: variant.price,
            maxQty: variant.left,
            attributes: picksOf(product, variant),
            // The bag opens once, when the last one is in.
            quiet: i < lines.length - 1,
          }),
        );
        if (addToCartAndSync.rejected.match(action)) {
          const failed = action.payload as { message?: string } | undefined;
          toast.error(
            `${product.name}: ${failed?.message ?? "Unable to add this"}`,
          );
          return;
        }
      }
    } finally {
      setAdding(false);
    }
  };

  return { addAll, adding };
}
