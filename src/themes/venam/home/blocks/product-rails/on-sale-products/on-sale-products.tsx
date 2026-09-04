import type { OnSaleProductsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/venam/product/ProductRail/product-rail";
import { listOnSaleProducts } from "@/features/Products/actions/product-discovery";

export default async function OnSaleProductsSection({
  config,
}: {
  config: OnSaleProductsSectionV1;
}) {
  if (config?.enabled === false) return null;

  const products = await listOnSaleProducts({
    limit: config?.limit ?? 6,
  });

  if (!products?.length) return null;

  return (
    <ProductRail
      title={config?.title ?? "On Sale"}
      subtitle={config?.subtitle ?? "Limited-time deals while stock lasts."}
      products={products as Product[]}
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
