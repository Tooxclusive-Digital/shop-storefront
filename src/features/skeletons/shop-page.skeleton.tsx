"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { useThemeContainer } from "@/themes/use-theme-container";
import { ProductCardSkeleton } from "@/features/Products/ui/ProductCard/product-card-skeleton";

/**
 * The shop page while it loads: the same frame as ShopPageClient (title,
 * filters sidebar, toolbar, three-across grid) so nothing jumps when the
 * products arrive. Cards come from the active theme's own skeleton.
 */
export function ShopPageSkeleton({ count = 12 }: { count?: number }) {
  const container = useThemeContainer();

  return (
    <section
      className={`${container} space-y-6 py-12`}
      aria-busy="true"
      aria-label="Loading products"
    >
      <header className="mb-10 flex flex-col gap-3">
        <Skeleton className="h-9 w-28 md:h-10" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
        {/* Filters: a few groups of rows, like the sidebar's facets */}
        <aside className="hidden space-y-8 md:block">
          {[5, 7, 4].map((rows, g) => (
            <div key={g} className="space-y-4 border-t pt-6">
              <Skeleton className="h-5 w-24" />
              {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-sm" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ))}
            </div>
          ))}
        </aside>

        <div className="space-y-6">
          {/* Toolbar: filters toggle, grid density, sort */}
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="hidden h-5 w-24 md:block" />
            <Skeleton className="h-9 w-40 md:w-60" />
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
            {Array.from({ length: count }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
