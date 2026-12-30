/**
 * Venam's homepage section dispatcher.
 *
 * Venam's own so far: `topCategories` (the circular, centred category
 * row) and the four product rails — latest / on-sale / best-sellers /
 * category-showcase — which exist as venam copies purely so they render
 * venam's ProductRail (and through it venam's ProductCard) rather than
 * modave's. Those blocks import their rail directly, per the registry's
 * rule that a theme never goes through the dispatch facades, so pointing
 * them at venam's rail is the only way to change the card they use.
 *
 * Everything else still renders modave's implementation, so a venam store
 * shows a complete homepage while the rest of the theme is built out.
 */
import { Suspense } from "react";
import { partOf } from "@/features/edit-mode/part";
import type { HomeSectionV1 } from "@/config/types/pages/Home/home-sections.types";

import TopCategories from "./categories/top-categories/top-categories";
import BrandCarousel from "@/themes/modave/home/blocks/brand-carousel/brand-carousel";
import { FeatureShowcaseSection } from "@/themes/modave/home/blocks/feature-showcase/feature-showcase";
import { TestimonialsSection } from "@/themes/modave/home/blocks/social-proof/testimonials/testimonials";
import { HappyCustomersSection } from "@/themes/modave/home/blocks/social-proof/happy-customers/happy-customers";
import { FeaturedProductSection } from "@/themes/modave/home/blocks/product-rails/featured-product/featured-product";
import ProductTabsRailSection from "./product-rails/product-tabs-rail/product-tabs-rail";
import LatestProductsSection from "./product-rails/latest-products/latest-products";
import OnSaleProductsSection from "./product-rails/on-sale-products/on-sale-products";
import BestSellersProductsSection from "./product-rails/best-sellers-products/best-sellers-products";
import CategoryShowcaseSection from "./product-rails/category-showcase/category-showcase";
import ProductCategoryGridSection from "@/themes/modave/home/blocks/categories/product-category-grid/product-category-grid";
import { PricingCardsSection } from "@/themes/modave/home/blocks/pricing-cards/pricing-cards";
import FeaturedServicesSection from "@/themes/modave/home/blocks/featured-services/featured-services";
import {
  CategoryGridSkeleton,
  ProductRailSkeleton,
  TopCategoriesSkeleton,
} from "@/features/skeletons";

export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;

  return (
    <div className="space-y-12">
      {sections.map(
        partOf((section, idx) => {
          const key =
            section.type === "categoryShowcase"
              ? `categoryShowcase-${section.id}`
              : `${section.type}-${idx}`;

          switch (section.type) {
            case "topCategories":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  key={key}
                  fallback={<TopCategoriesSkeleton count={12} />}
                >
                  <TopCategories key={key} config={section} />
                </Suspense>
              );

            case "featureShowcase":
              if (section.enabled === false) return null;
              return <FeatureShowcaseSection key={key} config={section} />;

            case "brandCarousel":
              if ("enabled" in section && section.enabled === false)
                return null;
              return <BrandCarousel key={key} config={section} />;

            case "productTabs":
              if (section.enabled === false) return null;
              return <ProductTabsRailSection key={key} config={section} />;

            case "testimonials":
              if (section.enabled === false) return null;
              return <TestimonialsSection key={key} config={section} />;

            case "happyCustomers":
              if (section.enabled === false) return null;
              return <HappyCustomersSection key={key} config={section} />;

            case "productCategoryGrid":
              if (section.enabled === false) return null;
              return (
                <Suspense key={key} fallback={<CategoryGridSkeleton />}>
                  <ProductCategoryGridSection config={section} />
                </Suspense>
              );

            case "featuredProduct":
              if (section.enabled === false) return null;
              return <FeaturedProductSection key={key} config={section} />;

            case "latestProducts":
              if (section.enabled === false) return null;
              return (
                <Suspense key={key} fallback={<ProductRailSkeleton />}>
                  <LatestProductsSection config={section} />
                </Suspense>
              );

            case "onSaleProducts":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  key={key}
                  fallback={<ProductRailSkeleton count={section.limit ?? 6} />}
                >
                  <OnSaleProductsSection config={section} />
                </Suspense>
              );

            case "bestSellersProducts":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  key={key}
                  fallback={<ProductRailSkeleton count={section.limit ?? 6} />}
                >
                  <BestSellersProductsSection config={section} />
                </Suspense>
              );

            case "categoryShowcase":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  key={key}
                  fallback={<ProductRailSkeleton count={section.limit ?? 6} />}
                >
                  <CategoryShowcaseSection config={section} />
                </Suspense>
              );

            // localGallery moved to src/themes/andrea/home/blocks — built for
            // Emilia Duncan's bridal/beauty storefront, now owned by andrea.

            case "pricingCards":
              if (section.enabled === false) return null;
              return <PricingCardsSection key={key} config={section} />;

            case "featuredServices":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  key={key}
                  fallback={
                    <ProductRailSkeleton
                      count={section.services?.length ?? 4}
                    />
                  }
                >
                  <FeaturedServicesSection config={section} />
                </Suspense>
              );

            default:
              return null;
          }
        }),
      )}
    </div>
  );
}
