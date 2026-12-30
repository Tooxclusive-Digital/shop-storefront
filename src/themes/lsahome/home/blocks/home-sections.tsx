import { partOf } from "@/features/edit-mode/part";
import { Fragment, Suspense } from "react";
import type { HomeSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { CategoryBrowserSection } from "./category-browser/category-browser";
import { CategoryBrowserSectionLive } from "./category-browser/category-browser-live";
import { CategoryBrowserSectionLiveSkeleton } from "./category-browser/category-browser-live.skeleton";
import { FabricBrowserSection } from "./fabric-browser/fabric-browser";
import { ColorSwatchSection } from "./color-swatch/color-swatch";
import { EditorialStorySection } from "./editorial-story/editorial-story";
import { TrustPressSection } from "./trust-press/trust-press";
import { FabricGuideTeaserSection } from "./fabric-guide-teaser/fabric-guide-teaser";
import { BlogTeaserSection } from "./blog-teaser/blog-teaser";
import BestSellersProductsSection from "./product-rails/best-sellers-products/best-sellers-products";
import { ProductRailSkeleton } from "../../product/ProductRail/product-rail-skeleton";
import { BED_HOME, bedHomeSection } from "../bed/bed-home";

/**
 * lsahome's own section dispatcher — renders only the section types this
 * theme owns (see the lsahome block in home-sections.types.ts). Any other
 * HomeSectionV1 member (built for another theme) is skipped rather than
 * delegated, since this theme deliberately shares no rendering code with
 * modave or any other theme.
 *
 * Section reveals are deliberately not uniform. Full-bleed editorial
 * blocks animate themselves internally (parallax + masked headline), so
 * wrapping them in an outer translate would fight that and cause a
 * double-move; they get a plain fade instead. Everything else rises.
 */
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;

  return (
    <div className="space-y-0">
      {sections.map(
        partOf((section, idx) => {
          const key = `${section.type}-${idx}`;

          const content = (() => {
            switch (section.type) {
              case "categoryBrowserSection":
                return section.useLiveCategories ? (
                  <Suspense
                    fallback={
                      <CategoryBrowserSectionLiveSkeleton config={section} />
                    }
                  >
                    <CategoryBrowserSectionLive config={section} />
                  </Suspense>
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
                // Loads the store's posts; the rest of the page doesn't wait.
                return (
                  <Suspense fallback={null}>
                    <BlogTeaserSection config={section} />
                  </Suspense>
                );
              case "bestSellersProducts":
                if (section.enabled === false) return null;
                return (
                  <Suspense
                    fallback={
                      <ProductRailSkeleton
                        count={section.limit ?? 8}
                        cardsPerRow={3}
                      />
                    }
                  >
                    <BestSellersProductsSection config={section} />
                  </Suspense>
                );
              default:
                return bedHomeSection(section);
            }
          })();

          if (!content) return null;

          // Sections owning their own internal motion must not also be
          // translated by the wrapper — the parallax reads as broken when
          // its container is moving too.
          const selfAnimating =
            section.type === "editorialStorySection" ||
            section.type === "fabricGuideTeaserSection";

          // These move only when the shopper picks something, and their
          // backgrounds meet edge to edge.
          if (BED_HOME.has(section.type)) {
            return <Fragment key={key}>{content}</Fragment>;
          }

          return (
            <ScrollReveal
              key={key}
              direction={selfAnimating ? "none" : "up"}
              distance={selfAnimating ? 0 : 28}
              duration={selfAnimating ? 0.8 : 0.7}
            >
              {content}
            </ScrollReveal>
          );
        }),
      )}
    </div>
  );
}
