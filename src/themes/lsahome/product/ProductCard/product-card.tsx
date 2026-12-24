"use client";

import { useMemo } from "react";
import type { Product } from "@/features/Products/types/products";
import { ItemCard } from "./item-card";
import { toItem } from "./offer";

export interface ProductCardProps {
  id: number | string;
  name: string;
  slug?: string;
  /** Where the card links, when not the product page itself: e.g. one
   * variant of it (/products/<slug>?variant=<id>). */
  href?: string;
  /** The product, where the page has it. The card needs nothing else. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  quickViewProduct?: any;
  imageSrc?: string | null;
  priceHtml?: string | null;
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;
  inStock?: boolean;
  averageRating?: number;
  ratingCount?: number;
}

/**
 * The shop's product card, for the shared pages that hand over a product
 * in parts. A list of whole products can use ItemCard itself.
 */
export function ProductCard({
  id,
  name,
  slug,
  href,
  quickViewProduct,
  imageSrc,
  priceHtml,
  regularPrice,
  salePrice,
  onSale,
  inStock,
  averageRating,
  ratingCount,
}: ProductCardProps) {
  const item = useMemo(
    () =>
      toItem(
        quickViewProduct ??
          ({
            id,
            name,
            slug: slug ?? "",
            images: imageSrc ? [{ id, src: imageSrc, alt: name }] : [],
            price_html: priceHtml ?? "",
            regular_price: regularPrice ?? "",
            sale_price: salePrice ?? "",
            on_sale: onSale ?? false,
            stock_status: inStock === false ? "outofstock" : "instock",
            average_rating: String(averageRating ?? 0),
            rating_count: ratingCount ?? 0,
            attributes: [],
            variations: [],
          } as unknown as Product),
      ),
    [
      quickViewProduct,
      id,
      name,
      slug,
      imageSrc,
      priceHtml,
      regularPrice,
      salePrice,
      onSale,
      inStock,
      averageRating,
      ratingCount,
    ],
  );
  return <ItemCard item={item} name={name} href={href} />;
}
