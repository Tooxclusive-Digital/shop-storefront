"use client";

import { useState } from "react";
import type { Product, WooVariation } from "@/features/Products/types/products";
import {
  findVariation,
  normOption,
  optionStock,
  pickableOptions,
  pickedAttributes,
  splitOptions,
  variantLabel,
  variationMatches,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { gaEvent } from "@/features/integrations/config/ga";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addToQuote } from "@/store/quoteSlice";
import { priceNow } from "../lib/price";
import { openingColour } from "../lib/product-photos";
import { useAddToBag } from "../product/use-add-to-bag";
import type { PriceFields } from "../product/product-price";

const sells = (v: WooVariation) => isProductInStock({ variations: [v] });

const priceFields = (p: Product | WooVariation): PriceFields => ({
  regularPrice: p.regular_price || p.price || null,
  salePrice: p.sale_price || null,
  onSale:
    !!p.on_sale &&
    Number(p.sale_price) > 0 &&
    Number(p.sale_price) < Number(p.regular_price || 0),
});

/**
 * Everything the product page decides: what is picked, what that costs,
 * whether it can be sold, and putting it in the bag or on a quote.
 *
 * The colour opens on the one in the photo. A size is never picked for the
 * shopper: one nobody chose is how the wrong size gets sent.
 */
export function useBuying(product: Product) {
  const dispatch = useAppDispatch();
  const { add, adding } = useAddToBag();
  const currency = useAppSelector((s) => s.runtimeConfig.currency.code);
  const quotes =
    useAppSelector(
      (s) => s.runtimeConfig.ui.product.productDetails?.context,
    ) === "QUOTE";

  const options = pickableOptions(product.attributes);
  const { colour, others } = splitOptions(options);

  const [picks, setPicks] = useState<Picks>(() => {
    const first: Picks = {};
    for (const o of options)
      first[o.name] =
        o === colour
          ? openingColour(
              product,
              (value) =>
                optionStock(product.variations, {}, o.name, value) !== "out",
            )
          : o.options.length === 1
            ? o.options[0]
            : null;
    return first;
  });
  const [colourPicked, setColourPicked] = useState(false);
  const [asked, setAsked] = useState(false);
  const [quantity, setQuantity] = useState(Math.max(1, product.moq ?? 1));

  const variations = product.variations ?? [];
  const unset = options.filter((o) => !picks[o.name]);
  const variation = unset.length ? null : findVariation(variations, picks);
  // Every variant the picks still allow, for a price before a size is set.
  const open = variations.filter((v) => variationMatches(v, picks));

  const exists = unset.length > 0 || !variations.length || !!variation;
  const inStock = variation ? sells(variation) : isProductInStock(product);
  const left = variation?.manage_stock
    ? Number(variation.stock_quantity ?? 0)
    : product.manage_stock && !variations.length
      ? Number(product.stock_quantity ?? 0)
      : null;

  // The price of what is picked, or the lowest of what is still open.
  const priced = [...(open.length ? open : variations)].sort(
    (a, b) => priceNow(a) - priceNow(b),
  );
  const from =
    !variation &&
    priced.length > 1 &&
    priceNow(priced[0]) !== priceNow(priced[priced.length - 1]);
  const price: PriceFields & { from?: boolean } = {
    ...priceFields(variation ?? priced[0] ?? product),
    priceHtml: product.price_html,
    from,
  };

  const pick = (name: string, value: string) => {
    if (name === colour?.name) setColourPicked(true);
    setPicks((now) => {
      const next = { ...now, [name]: value };
      if (
        !variations.length ||
        variations.some((v) => variationMatches(v, next))
      )
        return next;
      // Nothing comes in this and the other picks together: keep the
      // newest one and ask for the rest again.
      return Object.fromEntries(
        options.map((o) => [
          o.name,
          o.name === name
            ? value
            : o.options.length === 1
              ? o.options[0]
              : null,
        ]),
      );
    });
  };

  const attributes = pickedAttributes(options, picks);
  const photo =
    variation?.image?.src ??
    open.find((v) => v.image?.src)?.image?.src ??
    product.images?.[0]?.src ??
    null;

  const track = () => {
    const each = priceNow(variation ?? product);
    gaEvent("add_to_cart", {
      currency,
      value: each * quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_variant: Object.values(attributes).join(", ") || undefined,
          price: each,
          quantity,
        },
      ],
    });
  };

  const put = async (
    quiet?: boolean,
  ): Promise<"added" | "unpicked" | "failed"> => {
    if (unset.length) {
      setAsked(true);
      return "unpicked";
    }
    if (quotes) {
      dispatch(
        addToQuote({
          slug: product.slug,
          productId: String(product.id),
          variantId: variation ? String(variation.id) : null,
          quantity,
          name: product.name,
          moq: product.moq,
          variantLabel: variantLabel(options, picks),
          image: photo,
          attributes,
          price: variation?.price ? Number(variation.price) : null,
        }),
      );
      track();
      return "added";
    }
    if (!exists || !inStock) return "failed";
    if (!(await add(product, variation, attributes, quantity, quiet)))
      return "failed";
    track();
    return "added";
  };

  return {
    options,
    colour,
    others,
    picks,
    pick,
    colourPicked,
    unset,
    asked,
    exists,
    inStock,
    left,
    price,
    photo,
    quantity,
    setQuantity,
    quotes,
    adding,
    /** Adds it. False when something is still to be picked. */
    buy: async () => (await put()) !== "unpicked",
    /** Adds it with the bag left closed, on the way to checkout. */
    buyNow: () => put(true),
    /** "Plum, M" */
    summary: options
      .map((o) => (o.options.length > 1 ? picks[o.name] : null))
      .filter(Boolean)
      .join(", "),
    soldOut: (name: string, value: string) =>
      optionStock(variations, picks, name, value) === "out",
    /** The option whose pick is what makes this one sold out. */
    soldOutValue:
      variation && !inStock
        ? (picks[(others.at(-1) ?? colour)?.name ?? ""] ?? null)
        : null,
    photoOf: (name: string, value: string) =>
      variations.find(
        (v) =>
          v.attributes?.some(
            (a) =>
              normOption(a.name) === normOption(name) &&
              normOption(a.option) === normOption(value),
          ) && v.image?.src,
      )?.image?.src ?? null,
  };
}

export type Buying = ReturnType<typeof useBuying>;
