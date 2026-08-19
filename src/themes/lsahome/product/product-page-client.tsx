"use client";

import { useMemo, useState } from "react";
import type { Product, ProductReview } from "@/features/Products/types/products";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { resolveProductGuide } from "@/shared/utils/resolve-guide";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { ProductGallery } from "./ProductGallery/product-gallery";
import { ProductDetails } from "./ProductDetails/product-details";
import { ProductAccordion } from "./ProductDetails/product-accordion";
import { CompleteTheLook } from "./CompleteTheLook/complete-the-look";
import { ProductReviews } from "./ProductReviews/product-reviews";
import { RecommendedRail } from "./ProductRecommendations/recommended-rail";
import { RecentlyViewedRail } from "./ProductRecommendations/recently-viewed-rail";

interface ProductPageClientProps {
  product: Product;
  relatedProducts: Product[];
  user?: {
    name: string;
    email: string;
  } | null;
  reviews: ProductReview[];
  config: StorefrontConfigV1;
}

/** lsahome's own product detail page — carbon-copies the demo's PDP
 * structure (gallery + details side-by-side, accordion, Complete the
 * Look, reviews, recommended/recently-viewed rails). No visual
 * inheritance from modave's ProductPageClient; only genuinely shared,
 * non-visual business logic is reused (see each subcomponent's own
 * comments for what and why). */
export function ProductPageClient({
  product,
  relatedProducts,
  user,
  reviews,
  config,
}: ProductPageClientProps) {
  const [activeVariantImage, setActiveVariantImage] = useState<string | null>(
    null,
  );

  const primaryCategory = product.categories?.[0];

  // Which size guide (if any) this product offers in a modal — matched
  // on category, so a mattress PDP gets the mattress chart.
  const productGuide = useMemo(
    () => resolveProductGuide(product, config?.pages?.guides?.entries),
    [product, config],
  );
  const rating = Number(product.average_rating ?? 0);
  const reviewCount = product.rating_count ?? 0;

  return (
    <div className="w-full">
      <div className="mx-auto w-[95%] max-w-[88rem] pt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Shop All", href: "/shop" },
            ...(primaryCategory
              ? [
                  {
                    label: primaryCategory.name,
                    href: getCategoryHref(primaryCategory),
                  },
                ]
              : []),
            { label: product.name },
          ]}
        />
      </div>

      <section className="w-full pb-6 pt-1 md:pb-10 md:pt-2">
        <div className="mx-auto w-[95%] max-w-[88rem]">
          <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
            <div className="w-full lg:w-[55%]">
              <ProductGallery
                product={product}
                activeVariantImage={activeVariantImage}
              />
            </div>

            <div className="w-full lg:w-[45%]">
              <ProductDetails
                product={product}
                categoryLabel={primaryCategory?.name}
                productGuide={productGuide}
                onActiveVariantImageChange={setActiveVariantImage}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Everything below the buy box reveals on scroll. The gallery and
          details above are deliberately excluded — they are above the
          fold and animate on mount instead. */}
      <ScrollReveal>
        <section className="w-full py-10 md:py-14" style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}>
          <ProductAccordion product={product} />
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <CompleteTheLook productId={product.id} />
      </ScrollReveal>

      <ScrollReveal>
      <ProductReviews
        productId={product.id}
        slug={product.slug}
        reviews={reviews}
        rating={rating}
        count={reviewCount}
        user={user}
      />
      </ScrollReveal>

      <ScrollReveal>
        <RecommendedRail currentSlug={product.slug} relatedProducts={relatedProducts} />
      </ScrollReveal>

      <ScrollReveal>
        <RecentlyViewedRail currentSlug={product.slug} />
      </ScrollReveal>
    </div>
  );
}
