import type { CSSProperties } from "react";
import { Skeleton } from "@/shared/ui/skeleton";
import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";

/**
 * Mirrors CategoryBrowserSection's grid, or its row when
 * layout.tilesPerView is set, so the tile count/aspect ratio don't
 * visibly shift once real categories replace this fallback.
 */
export function CategoryBrowserSectionLiveSkeleton({
  config,
}: {
  config: CategoryBrowserSectionV1;
}) {
  const columns = config.layout?.columns ?? 6;
  const gridColsClass =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-1 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6";
  const aspectRatioClassName =
    config.layout?.aspectRatioClassName ?? "aspect-[3/4]";
  const paddingClassName = config.layout?.paddingClassName ?? "py-14 md:py-20";
  const maxWidthClassName = config.layout?.maxWidthClassName ?? "max-w-[88rem]";
  const count =
    config.liveCategorySlugs?.length || config.liveCategoriesLimit || 6;
  const tilesPerView = config.layout?.tilesPerView;
  const isRow = typeof tilesPerView === "number" && tilesPerView > 0;
  const rowStyle = isRow
    ? ({
        "--tile-w": `calc((100% - ${Math.ceil(tilesPerView) - 1} * 1.5rem) / ${tilesPerView})`,
        "--tile-w-sm": "calc((100% - 2 * 1rem) / 2.2)",
      } as CSSProperties)
    : undefined;

  return (
    <section className={`w-full bg-background ${paddingClassName}`}>
      <div className={`mx-auto w-[95%] ${maxWidthClassName}`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-64" />
          </div>
        </div>

        <div
          style={rowStyle}
          className={
            isRow
              ? "flex gap-4 overflow-hidden md:gap-6"
              : `grid gap-4 md:gap-6 ${gridColsClass}`
          }
        >
          {Array.from({ length: count }).map((_, idx) => (
            <div
              key={idx}
              className={`relative overflow-hidden rounded-xl ${aspectRatioClassName} ${
                isRow
                  ? "w-(--tile-w-sm) shrink-0 md:w-(--tile-w)"
                  : "w-full"
              }`}
            >
              <Skeleton className="absolute inset-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
