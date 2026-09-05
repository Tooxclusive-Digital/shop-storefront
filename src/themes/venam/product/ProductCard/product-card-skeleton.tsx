import { Skeleton } from "@/shared/ui/skeleton";

/** Mirrors venam's ProductCard — square-cornered image tile (no
 * rounding), rounded-full hover-icon slot, name + price stacked below
 * with an 8px gap from the image (mt-3). */
export function ProductCardSkeleton({
  imageAspectClassName = "aspect-[4/5]",
}: {
  imageAspectClassName?: string;
}) {
  return (
    <article className="flex flex-col w-full">
      <div
        className={`relative w-full ${imageAspectClassName} overflow-hidden bg-muted`}
      >
        <Skeleton className="absolute inset-0" />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </article>
  );
}
