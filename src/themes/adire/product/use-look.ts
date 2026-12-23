"use client";

import { useState } from "react";
import type { Product } from "@/features/Products/types/products";
import {
  findVariation,
  pickableOptions,
  pickedAttributes,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppSelector } from "@/store/hooks";
import { priceNow } from "../lib/price";
import { wholeAmounts } from "./product-price";
import { useAddToBag } from "./use-add-to-bag";

/** Whether a product can be bought along with others, from one button. */
export const canBeInLook = (product: Product) =>
  product.type !== "bundle" && isProductInStock(product);

/**
 * Buying several products with one button. Sizes and colours are chosen
 * for each first; none is assumed.
 */
export function useLook(
  /** Picks made somewhere else on the page, by product address. */
  given: Record<string, Picks> = {},
) {
  const [picks, setPicks] = useState<Record<string, Picks>>({});
  const [missing, setMissing] = useState(false);
  const { add, adding } = useAddToBag();
  const { canSee } = useCanSeePrice();
  const total = useDisplayLinesTotal();
  const context = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context,
  );

  const picksOf = (product: Product) =>
    given[product.slug] ?? picks[product.slug] ?? {};
  const toChoose = (product: Product) =>
    pickableOptions(product.attributes).filter(
      (o) => !picksOf(product)[o.name],
    );
  const variationOf = (product: Product) =>
    product.variations?.length && !toChoose(product).length
      ? findVariation(product.variations, picksOf(product))
      : null;
  const unpicked = (products: Product[]) =>
    products.some((p) => toChoose(p).length > 0);

  return {
    sells: canSee && (context ?? "CART") === "CART",
    adding,
    /** True after a try with something still to choose. */
    missing,
    unfinished: (products: Product[]) => missing && unpicked(products),
    picksOf,
    pick: (product: Product, option: string, value: string | null) =>
      setPicks((all) => ({
        ...all,
        [product.slug]: { ...all[product.slug], [option]: value },
      })),
    /** What they come to, one of each. */
    sumOf: (products: Product[]) =>
      wholeAmounts(
        total(
          products.map((p) => ({
            unitPrice: priceNow(variationOf(p) ?? p),
            quantity: 1,
          })),
        ),
      ),
    addAll: async (
      products: Product[],
    ): Promise<"added" | "unpicked" | "failed"> => {
      if (unpicked(products)) {
        setMissing(true);
        return "unpicked";
      }
      for (const product of products) {
        const options = pickableOptions(product.attributes);
        const ok = await add(
          product,
          variationOf(product),
          pickedAttributes(options, picksOf(product)),
        );
        if (!ok) return "failed";
      }
      setMissing(false);
      return "added";
    },
  };
}
