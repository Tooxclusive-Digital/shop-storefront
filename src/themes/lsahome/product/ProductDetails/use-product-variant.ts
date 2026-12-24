/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/features/Products/types/products";
import { useOptionPicks } from "@/features/Products/hooks/use-option-picks";
import {
  findVariation,
  isColourOption,
  normOption,
  optionOf,
  pickableOptions,
  pickedAttributes,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { isProductInStock } from "@/shared/utils/product-stock";

/** The most of one thing that goes in the bag at once. */
const MAX_IN_BAG = 10;

/**
 * Where to start when the first of every option happens to be sold out:
 * the nearest thing that isn't, in the same colour if there is one. Null
 * when the first will do, or when nothing is left at all.
 */
function firstInStock(product: Product, asked?: Picks) {
  const variations = (product.variations ?? []) as any[];
  const options = pickableOptions(product.attributes);
  const usual = Object.fromEntries(
    options.map((o) => [o.name, asked?.[o.name] ?? o.options[0]]),
  );
  const first = findVariation(variations, usual);
  if (first && isProductInStock(first)) return asked ? first : null;

  const colour = options.find((o) => isColourOption(o.name));
  const buyable = variations.filter((v) => isProductInStock(v));
  return (
    buyable.find(
      (v) =>
        colour && optionOf(v, colour.name) === normOption(usual[colour.name]),
    ) ??
    buyable[0] ??
    null
  );
}

/**
 * What the shopper has picked on a product page, and what that costs and
 * whether it's in stock. The page holds this, not the panel, because the
 * photos follow the colour. It is worked out while rendering, so the
 * server already draws the right price and a sold-out product as sold out.
 * `usual` is where to start instead of on the first of every option; keep
 * it the same object between renders.
 */
export function useProductVariant(product: Product, usual?: Picks) {
  // A link to one variant (?variant=<id>, as the Holiday Gift page's
  // design cards use) opens on that variant's options. An id this
  // product doesn't have is ignored.
  const variantId = useSearchParams()?.get("variant");
  const linked = useMemo(
    () =>
      (product.variations ?? []).find((x: any) => String(x.id) === variantId),
    [variantId, product],
  );
  const initialPicks = useMemo<Picks | undefined>(() => {
    const start = linked ?? firstInStock(product, usual);
    if (!start) return undefined;
    return Object.fromEntries(
      pickableOptions(product.attributes).map((a) => [
        a.name,
        optionOf(start as any, a.name) || null,
      ]),
    );
  }, [linked, product, usual]);

  const {
    options,
    colourOption,
    picks,
    pick: choose,
    pickedColour,
  } = useOptionPicks(product.attributes, undefined, initialPicks);
  const [touched, setTouched] = useState(!!linked);
  const pick = useCallback(
    (name: string, value: string) => {
      setTouched(true);
      choose(name, value);
    },
    // `choose` is remade on every render and only ever sets state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return useMemo(() => {
    const p = product as any;
    // Null when the picks match no variant — never some other variant, or
    // the shopper pays for one option and gets another.
    const variation = findVariation(
      (product.variations ?? []) as any[],
      picks,
    );
    const isUnavailable =
      (product.variations?.length ?? 0) > 0 && !variation;

    // A variation only speaks for itself when it carries stock fields;
    // one with none leaves it to the product's own.
    const ownStock =
      variation != null &&
      (variation.manage_stock != null ||
        variation.stock_status != null ||
        typeof variation.stock === "number");
    const isInStock =
      !isUnavailable &&
      isProductInStock(ownStock ? variation : { ...p, variations: [] });
    const counted = [variation, p].find((x) => x?.manage_stock);
    /** How many are left, or null when the shop doesn't count them. */
    const left = counted ? Number(counted.stock_quantity ?? 0) : null;

    const regularPrice: string | number | null =
      variation?.regular_price ||
      variation?.price ||
      p.regular_price ||
      p.price ||
      null;
    const salePrice: string | number | null =
      variation?.sale_price || p.sale_price || null;
    const onSale = !!((variation?.on_sale || p.on_sale) ?? false);

    return {
      options,
      colourOption,
      picks,
      pick,
      pickedColour,
      /** The shopper has picked something, rather than the page's defaults. */
      touched,
      variation,
      /** The picks match no variant, so nothing can be added. */
      isUnavailable,
      isInStock,
      left,
      maxQty: isInStock ? Math.min(MAX_IN_BAG, left ?? MAX_IN_BAG) : 0,
      regularPrice,
      salePrice,
      onSale: onSale && !!salePrice,
      /** This variant's own photo, or null when it has none of its own. */
      image: (variation?.image?.src ?? null) as string | null,
      /** Each picked option under its own name, for the bag. */
      attributes: pickedAttributes(options, picks),
    };
  }, [product, options, colourOption, picks, pick, pickedColour, touched]);
}

export type ProductVariant = ReturnType<typeof useProductVariant>;
