import type { BestSellersProductsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import { listBestSellerProducts } from "@/features/Products/actions/product-discovery";
import { LSAHOME_DEMO_CATALOG } from "@/themes/lsahome/data/demo-catalog";

// lsahome.json's store.id ("lsahome-preview") has no backing store in the
// database, so a real listBestSellerProducts() call returns [] outside of
// production — demo catalog fills that gap for local dev/preview. In
// production the real store is live, so the real endpoint is called.
const USE_DEMO_PRODUCTS = process.env.NODE_ENV !== "production";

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

  // No category pills: with a handful of bestsellers they listed nearly
  // every category once (and the same name twice when two categories
  // shared it), more noise than filter. Three across gives each card room.
  return (
    <ProductRail
      eyebrow={config?.eyebrow ?? "Most Loved"}
      title={config?.title ?? "Our Bestsellers"}
      subtitle={config?.subtitle ?? "Loved by our customers, again and again."}
      products={products as Product[]}
      cardsPerRow={3}
      sectionClassName={
        config.layout?.sectionClassName ?? "w-[95%] mx-auto max-w-[88rem] py-14 md:py-20"
      }
    />
  );
}
