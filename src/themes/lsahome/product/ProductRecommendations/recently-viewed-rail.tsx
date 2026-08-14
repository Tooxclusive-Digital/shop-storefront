"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "@/store/hooks";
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = useMemo(() => {
    return items
      .filter((item) => !currentSlug || item.slug !== currentSlug)
      .slice(0, 6)
      .map((item) => {
        const idAsNumber =
          typeof item.id === "number" ? item.id : Number(item.id) || 0;

        return {
          id: idAsNumber,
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
            ? [{ id: idAsNumber, src: item.image, alt: item.name }]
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
