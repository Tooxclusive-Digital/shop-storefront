import { Suspense } from "react";
import type { HomeSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { RevealFromSide } from "@/shared/animations/reveal-from-side";
import { CategoryBrowserSection } from "./category-browser/category-browser";
import { CategoryBrowserSectionLive } from "./category-browser/category-browser-live";
import { FabricBrowserSection } from "./fabric-browser/fabric-browser";
import { ColorSwatchSection } from "./color-swatch/color-swatch";
import { EditorialStorySection } from "./editorial-story/editorial-story";
import { TrustPressSection } from "./trust-press/trust-press";
import { FabricGuideTeaserSection } from "./fabric-guide-teaser/fabric-guide-teaser";
import { BlogTeaserSection } from "./blog-teaser/blog-teaser";
import BestSellersProductsSection from "./product-rails/best-sellers-products/best-sellers-products";
import { ProductRailSkeleton } from "@/features/skeletons";

/**
 * lsahome's own section dispatcher — renders only the section types this
 * theme owns (see the lsahome block in home-sections.types.ts). Any other
 * HomeSectionV1 member (built for another theme) is skipped rather than
 * delegated, since this theme deliberately shares no rendering code with
 * modave or any other theme.
 *
 * Every section slides up + fades in on scroll via the shared
 * RevealFromSide wrapper.
 */
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;

  return (
    <div className="space-y-0">
      {sections.map((section, idx) => {
        const key = `${section.type}-${idx}`;

        const content = (() => {
          switch (section.type) {
            case "categoryBrowserSection":
              return section.useLiveCategories ? (
                <CategoryBrowserSectionLive config={section} />
              ) : (
                <CategoryBrowserSection config={section} />
              );
            case "fabricBrowserSection":
              return <FabricBrowserSection config={section} />;
            case "colorSwatchSection":
              return <ColorSwatchSection config={section} />;
            case "editorialStorySection":
              return <EditorialStorySection config={section} />;
            case "trustPressSection":
              return <TrustPressSection config={section} />;
            case "fabricGuideTeaserSection":
              return <FabricGuideTeaserSection config={section} />;
            case "blogTeaserSection":
              return <BlogTeaserSection config={section} />;
            case "bestSellersProducts":
              if (section.enabled === false) return null;
              return (
                <Suspense
                  fallback={<ProductRailSkeleton count={section.limit ?? 8} />}
                >
                  <BestSellersProductsSection config={section} />
                </Suspense>
              );
            default:
              return null;
          }
        })();

        if (!content) return null;

        return (
          <RevealFromSide key={key}>{content}</RevealFromSide>
        );
      })}
    </div>
  );
}
