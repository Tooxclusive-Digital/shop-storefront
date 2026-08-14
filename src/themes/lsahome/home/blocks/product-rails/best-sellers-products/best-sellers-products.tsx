import type { BestSellersProductsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import { listBestSellerProducts } from "@/features/Products/actions/product-discovery";
import { LSAHOME_DEMO_CATALOG } from "@/themes/lsahome/data/demo-catalog";

// lsahome.json's store.id ("lsahome-preview") has no backing store in the
// database, so a real listBestSellerProducts() call would just return []
// — skip the network call entirely for this local preset and use the
// bundled demo catalog instead. Swap this back to always calling
// listBestSellerProducts() once this theme is attached to a real store.
const USE_DEMO_PRODUCTS = true;

export default async function BestSellersProductsSection({
  config,
}: {
  config: BestSellersProductsSectionV1;
}) {
  if (config?.enabled === false) return null;

  const products = USE_DEMO_PRODUCTS
    ? LSAHOME_DEMO_CATALOG
    : await listBestSellerProducts({
        limit: config?.limit ?? 8,
        windowDays: config?.windowDays ?? 30,
      });

  if (!products?.length) return null;

  const filters = Array.from(
    new Map(
      (products as Product[])
        .flatMap((p) => p.categories ?? [])
        .map((c) => [c.slug, { label: c.name, slug: c.slug }] as const),
    ).values(),
  );

  return (
    <ProductRail
      eyebrow={config?.eyebrow ?? "Most Loved"}
      title={config?.title ?? "Our Bestsellers"}
      subtitle={config?.subtitle ?? "Loved by our customers, again and again."}
      products={products as Product[]}
      filters={filters}
      sectionClassName={
        config.layout?.sectionClassName ?? "w-[95%] mx-auto max-w-[88rem] py-14 md:py-20"
      }
    />
  );
}
