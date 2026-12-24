"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { resolveProductGuide } from "@/shared/utils/resolve-guide";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { useAppSelector } from "@/store/hooks";
import { ProductGallery } from "./ProductGallery/product-gallery";
import { BuyBar } from "./ProductDetails/buy-bar";
import { ProductDetails, useBuyBox } from "./ProductDetails/product-details";
import { NextToOthers } from "./ProductDetails/next-to-others";
import { ProductTabs } from "./ProductDetails/product-tabs";
import { useProductVariant } from "./ProductDetails/use-product-variant";
import { mattressPageOf } from "./Mattress/page-of";
import { kindOf } from "./facts/kind";
import { sizeOptionOf } from "./facts/measure";
import { bedVars } from "../home/bed/styles";
import { ProductSections } from "./ProductSections/product-sections";
import { CompleteTheLook } from "./CompleteTheLook/complete-the-look";
import { Element } from "react-scroll";
import { ProductReviews } from "./ProductReviews/product-reviews";
import { RecommendedRail } from "./ProductRecommendations/recommended-rail";
import { RecentlyViewedRail } from "./ProductRecommendations/recently-viewed-rail";

/** Two products of the whole shop have one, so only they load it. */
const MattressPage = dynamic(() =>
  import("./Mattress/mattress-page").then((m) => m.MattressPage),
);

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

export function ProductPageClient(props: ProductPageClientProps) {
  const { config, product, reviews, user } = props;
  const mattress = mattressPageOf(config, product.slug);
  return mattress ? (
    <MattressPage
      product={product}
      page={mattress}
      reviews={reviews}
      config={config}
      user={user}
    />
  ) : (
    <OrdinaryPage {...props} />
  );
}

/** One product: its photos beside what it is and how to buy it, then its
 * own story, where it has one, then other things to look at. */
function OrdinaryPage({
  product,
  relatedProducts,
  user,
  reviews,
  config,
}: ProductPageClientProps) {
  const variant = useProductVariant(product);
  const buy = useBuyBox(product, variant);

  // Bath Linen › Towels: the most specific category, not the parent the
  // API happens to list first.
  const categoryTrail = productCategoryTrail(product.categories);
  const primaryCategory = categoryTrail[categoryTrail.length - 1];
  /** Others in that same category, for "in stock now" and to compare. */
  const alike = useMemo(
    () =>
      primaryCategory
        ? relatedProducts.filter(
            (p) =>
              p.slug !== product.slug &&
              p.categories?.some(
                (c) => String(c.id) === String(primaryCategory.id),
              ),
          )
        : [],
    [relatedProducts, primaryCategory, product.slug],
  );
  const kind = kindOf(product);
  const sizeOption = sizeOptionOf(product);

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
  // would otherwise never surface anywhere — the Details tab shows them
  // instead, unless this flag says the product already has a dedicated
  // section for them.
  const hasDedicatedSpecsSection = (
    config?.pages?.product?.bySlug?.[product.slug]?.sections ?? []
  ).some((s) => s.type === "specs");

  return (
    <div className="w-full" style={bedVars}>
      {/* The bar at the bottom of a phone belongs to this part alone. */}
      <div>
        <section className="lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="bg-(--sand) px-5 pt-3.5 pb-4.5 lg:p-[clamp(20px,2.6vw,40px)]">
            {/* The photos hold while the panel beside them scrolls past.
                Only from lg, where the two sit side by side. */}
            <div className="mx-auto max-w-205 lg:sticky lg:top-24">
              {/* Keyed on the colour: when the merchant has tagged photos
                  to it the gallery is a different set, so it starts again at
                  that colour's first shot. Without it a shopper on Navy's
                  fifth photo would land on Clay's fifth. */}
              <ProductGallery
                key={variant.pickedColour ?? "default"}
                product={product}
                // The page opens on the first photo of its colour, not on
                // the photo of whichever size happens to be listed first.
                activeVariantImage={variant.touched ? variant.image : null}
                activeColour={variant.pickedColour}
              />
            </div>
          </div>
          <ProductDetails
            product={product}
            variant={variant}
            buy={buy}
            category={primaryCategory}
            productGuide={productGuide}
            monogramEnabled={config?.pages?.monogram?.enabled !== false}
            reviewsEnabled={config?.meta?.reviews !== false}
            alike={alike}
            showTabs={showInfoSections}
            hideSpecs={hasDedicatedSpecsSection}
            className="px-5 pt-2 pb-8.5 lg:pt-2.5 lg:pr-(--pad) lg:pb-[clamp(36px,4vw,64px)] lg:pl-[clamp(28px,3.6vw,58px)]"
          />
        </section>
        <BuyBar
          price={buy.price}
          summary={buy.label}
          cartButton={buy.cartButton}
        />
      </div>

      {kind ? (
        <NextToOthers
          product={product}
          kind={kind}
          alike={alike}
          pickedSize={sizeOption ? variant.picks[sizeOption.name] : null}
        />
      ) : null}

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

      {/* Flag off: the tabs get a full-width band of their own below. */}
      {!showInfoSections && (
        <ScrollReveal>
          {/* bg-muted rather than a hardcoded oklch literal: the tint
              now comes from the theme, so it follows the brand hue and
              changes with the palette. */}
          <section className="w-full bg-muted py-10 md:py-14">
            <ProductTabs
              product={product}
              hideSpecs={hasDedicatedSpecsSection}
              className="mx-auto w-[95%] max-w-3xl"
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
