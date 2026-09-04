import type { CategoryShowcaseSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/venam/product/ProductRail/product-rail";
import { listProducts } from "@/features/Products/actions/products";

export default async function CategoryShowcaseSection({
  config,
}: {
  config: CategoryShowcaseSectionV1;
}) {
  if (config?.enabled === false) return null;
  if (!config?.categoryId) return null;

  const products = await listProducts({
    categoryId: config.categoryId,
    limit: config.limit ?? 6,
  });

  if (!products?.length) return null;

  // No `collections` prop is passed: venam's rail has no "Shop All" link
  // in its header, unlike modave's. The category stays reachable from the
  // nav and the category row.
  return (
    <ProductRail
      title={config.title}
      subtitle={config.subtitle}
      products={products as Product[]}
      layout={config.display === "grid" ? "wrap" : "rail"}
      sectionClassName={
        config.layout?.sectionClassName ??
        // Matches venam's header/footer container (w-[95%] capped at
        // 88rem). Modave's rail has no max width, so its wrappers omit
        // one — carrying that over here let the rails run wider than
        // the header on large screens.
        "w-[95%] mx-auto max-w-[88rem] py-8"
      }
    />
  );
}
