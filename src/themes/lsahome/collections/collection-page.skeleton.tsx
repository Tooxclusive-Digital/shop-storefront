import { Skeleton } from "@/shared/ui/skeleton";

/**
 * lsahome's own single-collection page skeleton — mirrors
 * collection-page-client.tsx's actual structure (isabelline title band
 * with breadcrumb, then a flat product grid, then a Shop by Room strip)
 * instead of the shared generic skeleton's sidebar-first layout.
 */
export function CollectionPageSkeleton({
  productCount = 12,
}: {
  productCount?: number;
}) {
  return (
    <div className="w-full">
      <div
        className="border-b"
        style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
      >
        <header className="mx-auto w-[95%] max-w-[88rem] flex flex-col gap-3 pt-8 pb-10 md:pt-10 md:pb-12">
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-3.5 w-3.5" />
            <Skeleton className="h-4 w-24" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-9 w-64 md:h-10 md:w-80" />
            <Skeleton className="h-5 w-[90%] max-w-2xl" />
          </div>
        </header>
      </div>

      <section className="mx-auto w-[95%] max-w-[88rem] pt-10 pb-2">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6">
          {Array.from({ length: productCount }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="flex flex-col w-full">
      <div className="relative w-full aspect-[4/5] overflow-hidden bg-muted">
        <Skeleton className="absolute inset-0" />
      </div>
      <div className="mt-3 flex flex-col gap-1">
        <Skeleton className="h-4 w-[85%]" />
        <Skeleton className="h-4 w-[45%]" />
      </div>
    </div>
  );
}
