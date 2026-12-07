"use client";

import type { Product } from "@/features/Products/types/products";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { RecommendedRail } from "./recommended-rail";
import { RecentlyViewedRail } from "./recently-viewed-rail";

/** lsahome's rails under a bundle (the bundle page is shared by every
 * theme): the Recommended and Recently Viewed rails its own product page
 * shows, in place of modave's. */
export function LsahomeBundleRails({
  currentSlug,
  relatedProducts,
}: {
  currentSlug: string;
  relatedProducts: Product[];
}) {
  return (
    <>
      <ScrollReveal>
        <RecommendedRail
          currentSlug={currentSlug}
          relatedProducts={relatedProducts}
        />
      </ScrollReveal>
      <ScrollReveal>
        <RecentlyViewedRail currentSlug={currentSlug} />
      </ScrollReveal>
    </>
  );
}
