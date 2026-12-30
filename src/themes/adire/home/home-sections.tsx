import { partName } from "@/features/edit-mode/part";
import { Suspense, type ReactNode } from "react";
import type { HomeSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { ProductRowSkeleton } from "../product/product-skeletons";
import { CategoryNames, CategoryPhotos } from "./sections/categories";
import { Feature } from "./sections/feature";
import { FeaturedProduct } from "./sections/featured-product";
import {
  BestSellers,
  CategoryShowcase,
  LatestProducts,
  OnSaleProducts,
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
    case "topCategories":
      return (
        <Suspense fallback={<div className="h-20 lg:h-56" />}>
          <CategoryNames config={section} />
        </Suspense>
      );
    case "productCategoryGrid":
      return row(<CategoryPhotos config={section} />);
    case "shopTheLook":
      return (
        <Suspense
          fallback={<div className="h-[430px] bg-secondary lg:h-[820px]" />}
        >
          <ShopTheLook config={section} />
        </Suspense>
      );
    case "featureShowcase":
      return <Feature config={section} />;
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

/** The home page under the hero, in the shop's own order. */
export function HomeSections({ sections }: { sections?: HomeSectionV1[] }) {
  if (!sections?.length) return null;
  return (
    // Spacing by gap, so a section with nothing to show leaves no hole.
    <div className="flex flex-col gap-12 pt-11 pb-14 lg:gap-[104px] lg:pt-20 lg:pb-[104px]">
      {sections.map((section, i) => {
        if ("enabled" in section && section.enabled === false) return null;
        const id = "id" in section && section.id ? section.id : i;
        return (
          <Section key={`${section.type}-${id}`} part={partName(section)}>
            {render(section)}
          </Section>
        );
      })}
    </div>
  );
}

/** Lets a wide row scroll inside the column instead of stretching it. */
const Section = ({
  part,
  children,
}: {
  part?: string;
  children: ReactNode;
}) => (
  <div data-part={part} className="min-w-0 empty:hidden">
    {children}
  </div>
);
