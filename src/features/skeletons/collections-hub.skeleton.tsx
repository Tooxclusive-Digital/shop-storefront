"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { ProductRailSkeleton } from "@/features/Products/ui/ProductRail/product-rail-skeleton";

/**
 * A collections hub while it loads: the header (breadcrumb, title,
 * description) and a rail per sub-collection, the way the hub renders
 * once its groups arrive. Rails come from the active theme.
 */
export function CollectionsHubSkeleton({ rails = 2 }: { rails?: number }) {
  return (
    <div
      className="mx-auto w-[95%] space-y-10 py-10"
      aria-busy="true"
      aria-label="Loading collection"
    >
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-56 md:h-10" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </header>

      {Array.from({ length: rails }).map((_, i) => (
        <ProductRailSkeleton key={i} sectionClassName="w-full py-8" />
      ))}
    </div>
  );
}
