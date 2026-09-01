import { ProductCardSkeleton } from "../ProductCard/product-card-skeleton";

/** Generic product-grid loading state for route-level loading.tsx files
 * (shop, search, home) — dispatches each card to the active theme via
 * ProductCardSkeleton so the placeholder shape matches what will
 * actually render. */
export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
