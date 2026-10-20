"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { selectRecentlyViewedItems } from "@/store/recentlyViewedSlice";
import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";

interface RecentlyViewedRailProps {
  currentSlug?: string;
}

/** "Pick up where you left off" rail — same data source as modave's
 * RecentlyViewedRail (recentlyViewedSlice, already populated by
 * ProductCard's handleMarkRecentlyViewed on every product click),
 * rendered through lsahome's own ProductRail. Hydration-safe mount
 * gate avoids an SSR/client mismatch since this reads client-only
 * (persisted) state. */
export function RecentlyViewedRail({ currentSlug }: RecentlyViewedRailProps) {
  const items = useAppSelector(selectRecentlyViewedItems);
  const mounted = useHydrated();

  const products = useMemo(() => {
    return items
      .filter((item) => !currentSlug || item.slug !== currentSlug)
      .slice(0, 6)
      .map((item) => {
        const colors = item.colors ?? [];

        return {
          // The id as stored. Ids are UUIDs, and coercing them to a
          // number turned every one into 0, which the card then passed
          // on to wishlist and compare.
          id: item.id,
          name: item.name,
          slug: item.slug ?? "",
          permalink: item.slug ? `/products/${item.slug}` : "#",

          price: item.salePrice ?? item.regularPrice ?? "",
          regular_price: item.regularPrice ?? "",
          sale_price: item.salePrice ?? "",
          on_sale: item.onSale ?? false,
          price_html: item.priceHtml ?? "",
          average_rating: String(item.averageRating ?? "0"),
          rating_count: item.ratingCount ?? 0,

          images: item.image
            ? [{ id: item.id, src: item.image, alt: item.name }]
            : [],

          // Rebuilt in the shape the card reads its swatches from: one
          // variation per colour carrying that colour's photo, and the
          // colour attribute carrying the merchant's swatch hexes. These
          // variations have no prices, so quick view still fetches the
          // full product before showing anything.
          variations: colors.map((c) => ({
            attributes: [{ name: "Color", option: c.name }],
            image: c.image ? { src: c.image } : null,
          })),
          attributes: colors.length
            ? [
                {
                  name: "Color",
                  options: colors.map((c) => c.name),
                  optionSwatches: colors
                    .filter((c) => c.hex)
                    .map((c) => ({ value: c.name, hex: c.hex })),
                },
              ]
            : [],

          tags: [],
        } as unknown as Product;
      });
  }, [items, currentSlug]);

  if (!mounted || products.length === 0) return null;

  return (
    <ProductRail
      eyebrow="Recently Viewed"
      title="Pick Up Where You Left Off"
      products={products}
      sectionClassName="w-[95%] mx-auto max-w-[88rem] py-14 md:py-20"
    />
  );
}
