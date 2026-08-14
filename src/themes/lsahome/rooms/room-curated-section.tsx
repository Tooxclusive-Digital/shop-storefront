import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import type { Product as WooProduct } from "@/features/Products/types/products";
import type { RoomCuratedSection as RoomCuratedSectionConfig } from "./data/room-pages.types";

export function RoomCuratedSection({
  section,
}: {
  section: RoomCuratedSectionConfig & { products: WooProduct[] };
}) {
  return (
    <ProductRail
      title={section.title}
      subtitle={section.subtitle}
      products={section.products}
      sectionClassName="w-[95%] mx-auto max-w-[88rem] py-8"
    />
  );
}
