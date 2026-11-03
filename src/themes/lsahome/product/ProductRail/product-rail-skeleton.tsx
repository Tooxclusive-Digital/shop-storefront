"use client";

import { Skeleton } from "@/shared/ui/skeleton";

interface ProductRailSkeletonProps {
  title?: string;
  subtitle?: string;
  sectionClassName?: string;
  count?: number;
  /** Matches ProductRail's cardsPerRow — default 4. */
  cardsPerRow?: 3 | 4;
}

/** Mirrors lsahome's ProductRail — 95%-width max-w-[88rem] container, 2
 * cards visible on mobile / 3 or 4 on desktop, rounded-full nav arrows. */
export function ProductRailSkeleton({
  sectionClassName = "w-[95%] mx-auto max-w-[88rem] py-14 md:py-20",
  count = 4,
  cardsPerRow = 4,
}: ProductRailSkeletonProps) {
  return (
    <section className={sectionClassName}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <Skeleton className="h-8 w-56 md:h-11 md:w-80" />
        </div>
        <div className="hidden md:flex items-center gap-2">
          <Skeleton className="h-11 w-11 rounded-full" />
          <Skeleton className="h-11 w-11 rounded-full" />
        </div>
      </div>

      <div className="flex gap-4 overflow-hidden md:gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={`w-[calc(50%-0.5rem)] shrink-0 space-y-3 ${
              cardsPerRow === 3
                ? "md:w-[calc((100%-3rem)/3)]"
                : "md:w-[calc((100%-4.5rem)/4)]"
            }`}
          >
            <Skeleton className="w-full aspect-[4/5] rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </section>
  );
}
