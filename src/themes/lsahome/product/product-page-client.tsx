"use client";

import { useMemo, useState } from "react";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { resolveProductGuide } from "@/shared/utils/resolve-guide";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { useAppSelector } from "@/store/hooks";
import {
  pickableOptions,
  splitOptions,
} from "@/features/Products/lib/variant-options";
import { ProductGallery } from "./ProductGallery/product-gallery";
import { ProductDetails } from "./ProductDetails/product-details";
import { ProductAccordion } from "./ProductDetails/product-accordion";
import { ProductSections } from "./ProductSections/product-sections";
import { CompleteTheLook } from "./CompleteTheLook/complete-the-look";
import { Element } from "react-scroll";
import { ProductReviews } from "./ProductReviews/product-reviews";
import { RecommendedRail } from "./ProductRecommendations/recommended-rail";
import { RecentlyViewedRail } from "./ProductRecommendations/recently-viewed-rail";
import { MobileProductIntro } from "@/features/Products/ui/ProductIntro/mobile-product-intro";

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
  // The colour the page opens on (every option starts on its first
  // value), worked out here as well so the server renders that colour's
  // photos, not every photo until the selector reports in after hydration.
  const [activeColour, setActiveColour] = useState<string | null>(
    () =>
      splitOptions(pickableOptions(product.attributes)).colour?.options[0] ??
      null,
  );

  // Bath Linen › Towels, and "Towels" over the title: the most specific
  // category, not the parent the API happens to list first.
  const categoryTrail = productCategoryTrail(product.categories);
  const primaryCategory = categoryTrail[categoryTrail.length - 1];

  // Which size guide (if any) this product offers in a modal — matched
  // on category, so a mattress PDP gets the mattress chart.
  // From the runtime store, not the config prop: the admin's toggle
  // writes to the runtime payload, and reading `config` directly meant
  // the flag only worked for the local JSON preset — a toggle in the
  // customizer changed nothing on a database-backed store.
  const showInfoSections = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails.showInfoSections,
  );

  const productGuide = useMemo(
    () => resolveProductGuide(product, config?.pages?.guides?.entries),
    [product, config],
  );
  const rating = Number(product.average_rating ?? 0);
  const reviewCount = product.rating_count ?? 0;

  // A handful of products (currently the two mattresses) get bespoke,
  // hand-authored content below the fold — including their own tabbed
  // Specifications section under "Inside the mattress" (see
  // ProductSections). Everything else has no such section, so its specs
  // would otherwise never surface anywhere — ProductAccordion folds them
  // in as their own rows instead, unless this flag says the product
  // already has a dedicated section for them.
  const hasDedicatedSpecsSection = (
    config?.pages?.product?.bySlug?.[product.slug]?.sections ?? []
  ).some((s) => s.type === "specs");

  // Only the product's own category, not its parents: Home › Shop All ›
  // Throw Blanket › Amaris, not › Soft Furnishings › Throw Blanket ›.
  const breadcrumb = (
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
  );

  return (
    <div className="w-full">
      {/* Stacked (below lg) the trail leads the page. Side by side it moves
          into the details column, so the gallery starts at the top. */}
      <div className="mx-auto w-[95%] max-w-352 pt-6 lg:hidden">
        {breadcrumb}
      </div>

      <section className="w-full pb-6 pt-1 md:pb-10 md:pt-2 lg:pt-6">
        <div className="mx-auto w-[95%] max-w-352">
          {/* Stacked (below lg): what the product is comes before the
              photos, so what sits directly under them is the choice of
              size and colour. The details panel hides its own copies at
              these widths (mobileIntroAbove). Side by side from lg, the
              panel shows them as before. */}
          <MobileProductIntro
            className="mb-5 lg:hidden"
            category={primaryCategory?.name}
            name={product.name}
            description={product.description}
            categoryClassName="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            nameClassName="font-sans text-lg font-medium leading-tight text-foreground md:text-xl"
            descriptionClassName="prose-p:font-normal prose-p:text-sm prose-li:font-normal prose-li:text-sm"
          />

          {/* items-start so the sticky child has room to travel — with
              the default stretch both columns match the taller one and
              sticky has nothing to scroll within. */}
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:gap-14">
            {/* The gallery holds while the buy box and its info sections
                scroll past, the same treatment modave gives it. Only
                from lg, where the two sit side by side; stacked on
                mobile it would pin over the content below. */}
            <div className="w-full self-start lg:sticky lg:top-16 lg:w-[60%]">
              {/* Keyed on the colour: when the merchant has tagged
                  photos to it the gallery is a different set of images,
                  so remounting resets the active index to that colour's
                  first shot. Without it a shopper on Navy's fifth photo
                  would land on Clay's fifth, since both lists are the
                  same length and nothing else would reset position. */}
              <ProductGallery
                key={activeColour ?? "default"}
                product={product}
                activeVariantImage={activeVariantImage}
                activeColour={activeColour}
              />
            </div>

            <div className="w-full lg:w-[40%]">
              <div className="hidden lg:block">{breadcrumb}</div>
              <ProductDetails
                product={product}
                categoryLabel={primaryCategory?.name}
                productGuide={productGuide}
                monogramEnabled={config?.pages?.monogram?.enabled !== false}
                mobileIntroAbove
                onActiveVariantImageChange={setActiveVariantImage}
                onActiveColourChange={setActiveColour}
              />

              {/* With the flag on, the info sections sit beside the
                  gallery rather than in their own band below — the same
                  placement switch modave makes, so one JSON value
                  behaves the same on both themes. */}
              {showInfoSections && (
                <div className="mt-8">
                  <ProductAccordion
                    product={product}
                    inline
                    hideSpecs={hasDedicatedSpecsSection}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Everything below the buy box reveals on scroll. The gallery and
          details above are deliberately excluded — they are above the
          fold and animate on mount instead. */}
      {/* The product's own story first — construction, layers, FAQ —
          then the sideways click. Sending a shopper to other products
          before explaining this one gives up on the sale too early.
          Renders nothing for a product with no entry, in which case the
          related rail follows the buy box directly. */}
      <ProductSections
        sections={config?.pages?.product?.bySlug?.[product.slug]?.sections}
        product={product}
      />

      <ScrollReveal>
        <RecommendedRail
          currentSlug={product.slug}
          relatedProducts={relatedProducts}
        />
      </ScrollReveal>

      {/* Flag off: the accordion falls back to its own full-width band
          below the buy box. */}
      {!showInfoSections && (
        <ScrollReveal>
          {/* bg-muted rather than a hardcoded oklch literal: the tint
              now comes from the theme, so it follows the brand hue and
              changes with the palette. */}
          <section className="w-full bg-muted py-10 md:py-14">
            <ProductAccordion
              product={product}
              hideSpecs={hasDedicatedSpecsSection}
            />
          </section>
        </ScrollReveal>
      )}

      <ScrollReveal>
        <CompleteTheLook productId={product.id} />
      </ScrollReveal>

      <ScrollReveal>
        <RecentlyViewedRail currentSlug={product.slug} />
      </ScrollReveal>

      {/* Reviews last: an empty state reading "no reviews yet" is a weak
          note to end the product story on, so the rails get to sell
          first. */}
      {/* Named target for the star rating in the buy box, matching the
          convention modave and venam already use — same name, same
          react-scroll mechanism, so one Rating component works across
          every theme. */}
      {/* Off when the store hasn't turned on the Reviews plugin. */}
      {config?.meta?.reviews !== false && (
        <Element name="reviews-section">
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
        </Element>
      )}
    </div>
  );
}
