import { partName } from "@/features/edit-mode/part";
import { Suspense, type ReactNode } from "react";
import type {
  FeatureShowcaseSectionV1,
  HomeSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { ProductRowSkeleton } from "../product/product-skeletons";
import { CategoryTiles, TopCategories } from "./sections/categories";
import { Features } from "./sections/feature";
import { FeaturedProduct } from "./sections/featured-product";
import {
  BestSellers,
  CategoryShowcase,
  LatestProducts,
  OnSaleProducts,
  ShopByPrice,
  TabbedProducts,
} from "./sections/product-rows";
import { ShopTheLook } from "./sections/shop-the-look";
import {
  Brands,
  HappyCustomers,
  PriceList,
  Services,
  Testimonials,
  TextColumns,
} from "./sections/words";

const row = (children: ReactNode) => (
  <Suspense fallback={<ProductRowSkeleton />}>{children}</Suspense>
);

/** The section itself, or null for one this theme has no drawing of. */
function render(section: HomeSectionV1): ReactNode {
  switch (section.type) {
    case "latestProducts":
      return row(<LatestProducts config={section} />);
    case "onSaleProducts":
      return row(<OnSaleProducts config={section} />);
    case "bestSellersProducts":
      return row(<BestSellers config={section} />);
    case "categoryShowcase":
      return row(<CategoryShowcase config={section} />);
    case "productTabs":
      return row(<TabbedProducts config={section} />);
    case "shopByPrice":
      return row(<ShopByPrice config={section} />);
    case "topCategories":
      return row(<TopCategories config={section} />);
    case "productCategoryGrid":
      return row(<CategoryTiles config={section} />);
    case "shopTheLook":
      return row(<ShopTheLook config={section} />);
    case "featuredProduct":
      return row(<FeaturedProduct config={section} />);
    case "textColumns":
      return <TextColumns config={section} />;
    case "testimonials":
      return <Testimonials config={section} />;
    case "happyCustomers":
      return <HappyCustomers config={section} />;
    case "brandCarousel":
      return <Brands config={section} />;
    case "pricingCards":
      return <PriceList config={section} />;
    case "featuredServices":
      return row(<Services config={section} />);
    default:
      return null;
  }
}

const isOn = (section: HomeSectionV1) =>
  !("enabled" in section && section.enabled === false);

type Block = { key: string; part?: string; content: ReactNode };

/** Two photo sections one after the other stand side by side. */
function blocksOf(sections: HomeSectionV1[]): Block[] {
  const blocks: Block[] = [];
  let pair: { key: string; features: FeatureShowcaseSectionV1[] } | null = null;
  sections.forEach((section, i) => {
    const id = "id" in section && section.id ? section.id : i;
    const key = `${section.type}-${id}`;
    if (section.type !== "featureShowcase") {
      pair = null;
      blocks.push({ key, part: partName(section), content: render(section) });
      return;
    }
    if (pair && pair.features.length < 2 && !section.productSlug) {
      pair.features.push(section);
      return;
    }
    const features = [section];
    pair = section.productSlug ? null : { key, features };
    // Each photo carries its own mark: see Features.
    blocks.push({ key, content: <Features features={features} /> });
  });
  return blocks;
}

/** The home page under the hero, in the shop's own order. */
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  const on = (sections ?? []).filter(isOn);
  if (!on.length) return null;
  return (
    // Spacing by gap, so a section with nothing to show leaves no hole.
    <div className="flex flex-col gap-8 pt-8 pb-10 lg:gap-14 lg:pt-[52px] lg:pb-[72px]">
      {blocksOf(on).map(({ key, part, content }) => (
        // Lets a wide row scroll inside the column instead of stretching it.
        <div key={key} data-part={part} className="min-w-0 empty:hidden">
          {content}
        </div>
      ))}
    </div>
  );
}
