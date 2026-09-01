import { ProductGridSkeleton } from "@/features/Products/ui/ProductGrid/product-grid-skeleton";

export default function ShopLoading() {
  return (
    <div className="w-[95%] mx-auto max-w-[88rem] py-10">
      <ProductGridSkeleton count={24} />
    </div>
  );
}
