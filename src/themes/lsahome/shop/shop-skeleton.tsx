import { cn } from "@/lib/utils";
import { Skeleton } from "@/shared/ui/skeleton";
import { bedVars, productGrid } from "../home/bed/styles";
import { ProductCardSkeleton } from "../product/ProductCard/product-card-skeleton";

/** The shop page before it arrives: its board, its bar and the first
 *  department, where they will be. */
export function ShopSkeleton() {
  const line = "bg-(--sand)/15";
  return (
    <div style={bedVars} aria-busy aria-label="Loading the shop">
      <div className="bg-primary px-5 pt-5 pb-5 md:px-(--pad) md:pt-[clamp(24px,2.7vw,44px)] md:pb-[clamp(28px,2.9vw,46px)]">
        <Skeleton
          className={cn(line, "h-35 w-72 max-w-full md:h-[5.5vw] md:w-[85%]")}
        />
        <div className="mt-6 grid gap-5 md:grid-cols-4 md:gap-12">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <Skeleton className={cn(line, "h-9 w-32")} />
              <div className="mt-4 hidden space-y-3.5 md:block">
                {Array.from({ length: 8 }, (_, k) => (
                  <Skeleton key={k} className={cn(line, "h-4.5 w-40")} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex min-h-14 items-center justify-between border-b px-(--pad) md:min-h-15">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="px-(--pad) pt-9 pb-16">
        <Skeleton className="mb-5 h-11 w-40" />
        <div className={productGrid}>
          <Skeleton className="col-span-full aspect-5/4 rounded-[3px] md:col-span-2 md:row-span-2 md:aspect-auto" />
          {[0, 1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
