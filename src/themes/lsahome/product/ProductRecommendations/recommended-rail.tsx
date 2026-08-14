import type { Product } from "@/features/Products/types/products";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";

interface RecommendedRailProps {
  currentSlug: string;
  relatedProducts: Product[];
}

/** "Recommended" rail — same data source as modave's
 * ProductRecommendationsStacked (relatedProducts, already fetched
 * server-side via same-category listProducts in the shared route),
 * rendered through lsahome's own ProductRail. */
export function RecommendedRail({ currentSlug, relatedProducts }: RecommendedRailProps) {
  const products = relatedProducts.filter((p) => p.slug !== currentSlug);

  if (products.length === 0) return null;

  return (
    <ProductRail
      eyebrow="Recommended"
      title="Shop the Collection"
      subtitle="Recommended picks based on this product's category."
      products={products}
      sectionClassName="w-[95%] mx-auto max-w-[88rem] py-14 md:py-20"
    />
  );
}
