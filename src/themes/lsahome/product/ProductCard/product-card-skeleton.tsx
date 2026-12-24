import { Skeleton } from "@/shared/ui/skeleton";

/** The product card before it arrives: its photo, name, price and dots. */
export function ProductCardSkeleton() {
  return (
    <div className="w-full">
      <Skeleton className="aspect-4/5 w-full rounded-[3px]" />
      <Skeleton className="mt-3 h-6 w-3/4" />
      <Skeleton className="mt-2 h-4 w-1/3" />
      <Skeleton className="mt-2.5 h-5 w-1/2" />
    </div>
  );
}
