/* eslint-disable @typescript-eslint/no-explicit-any */
// src/features/Shop/ui/shop-page-client.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type {
  Product,
  ProductCardSize,
} from "@/features/Products/types/products";
import { useInfiniteQuery } from "@tanstack/react-query";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { Button } from "@/shared/ui/button";
import { ProductCardSwitch } from "@/features/Products/ui/ProductCard/product-card-switch";
import { isProductInStock } from "@/shared/utils/product-stock";
import { GridDensityToggle } from "@/shared/ui/grid-density-toggle";
import { useThemeContainer } from "@/themes/use-theme-container";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { useThemeComponents } from "@/themes/theme-client-context";
import { useThemeKey } from "@/themes/use-theme-key";
import { ViewModeToggle } from "@/themes/venam/ui/view-mode-toggle";
import { SlidersHorizontal } from "lucide-react";
import {
  ShopFiltersSidebar,
  ShopFiltersState,
  ShopFilterMeta,
} from "./shop-filters-sidebar";

// shadcn
import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

// react-icons
import { FaSortAmountDownAlt, FaSortAmountUpAlt, FaStar } from "react-icons/fa";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";

function asNumberPrice(p: Product): number | null {
  const anyP: any = p as any;
  const raw = anyP?.price ?? anyP?.regular_price ?? null;
  const n = raw == null ? NaN : Number(raw);
  return Number.isFinite(n) ? n : null;
}

function buildMeta(products: Product[]): ShopFilterMeta {
  const colors = new Set<string>();
  const sizes = new Set<string>();
  const tags = new Set<string>();

  let min = Number.POSITIVE_INFINITY;
  let max = 0;

  for (const p of products) {
    const price = asNumberPrice(p);
    if (price != null) {
      min = Math.min(min, price);
      max = Math.max(max, price);
    }

    const attrs = (p as any)?.attributes ?? [];
    for (const a of attrs) {
      const name = String(a?.name ?? "").toLowerCase();
      const options: string[] = (a?.options ?? []).map(String);

      if (name.includes("color")) options.forEach((v) => colors.add(v));
      if (name.includes("size")) options.forEach((v) => sizes.add(v));
    }

    const pTags = ((p as any)?.tags ?? []) as Array<{ name?: string }>;
    pTags.forEach((t) => t?.name && tags.add(t.name));
  }

  const priceMin = Number.isFinite(min) ? Math.floor(min) : 0;
  const priceMax = Number.isFinite(max) ? Math.ceil(max) : 0;

  return {
    allColors: Array.from(colors).sort(),
    allSizes: Array.from(sizes).sort(),
    allTags: Array.from(tags).sort(),
    counts: buildCounts(products),
    priceMin,
    priceMax: Math.max(priceMax, priceMin),
  };
}

/**
 * How many products carry each facet value.
 *
 * Counted over the full product set rather than the currently filtered
 * one, so a count never drops to zero the moment its own facet group is
 * used — a shopper who ticks "Stone" should still see how many "Copper"
 * items exist, not "(0)".
 */
function buildCounts(products: Product[]): ShopFilterMeta["counts"] {
  const colors: Record<string, number> = {};
  const sizes: Record<string, number> = {};
  const tags: Record<string, number> = {};

  for (const p of products) {
    const attrs = (p as any)?.attributes ?? [];
    // Sets first: an attribute can list the same option twice across
    // variations, and a product should count once either way.
    const pColors = new Set<string>();
    const pSizes = new Set<string>();

    for (const a of attrs) {
      const name = String(a?.name ?? "").toLowerCase();
      const options: string[] = (a?.options ?? []).map(String);
      if (name.includes("color")) options.forEach((v) => pColors.add(v));
      if (name.includes("size")) options.forEach((v) => pSizes.add(v));
    }

    pColors.forEach((c) => (colors[c] = (colors[c] ?? 0) + 1));
    pSizes.forEach((s) => (sizes[s] = (sizes[s] ?? 0) + 1));

    const pTags = ((p as any)?.tags ?? []) as Array<{ name?: string }>;
    new Set(pTags.map((t) => t?.name).filter(Boolean) as string[]).forEach(
      (t) => (tags[t] = (tags[t] ?? 0) + 1),
    );
  }

  return { colors, sizes, tags };
}

function applyFilters(
  products: Product[],
  filters: ShopFiltersState,
  opts: { showOnSaleOnly: boolean },
) {
  const { colors, sizes, tags, minPrice, maxPrice } = filters;

  return products.filter((p) => {
    const anyP: any = p as any;

    if (opts.showOnSaleOnly && !Boolean(anyP?.on_sale)) return false;

    const price = asNumberPrice(p);
    if (minPrice != null && price != null && price < minPrice) return false;
    if (maxPrice != null && price != null && price > maxPrice) return false;

    const attrs = anyP?.attributes ?? [];
    const productColors = new Set<string>();
    const productSizes = new Set<string>();

    for (const a of attrs) {
      const name = String(a?.name ?? "").toLowerCase();
      const options: string[] = (a?.options ?? []).map(String);

      if (name.includes("color")) options.forEach((v) => productColors.add(v));
      if (name.includes("size")) options.forEach((v) => productSizes.add(v));
    }

    if (colors.length > 0 && !colors.some((c) => productColors.has(c)))
      return false;
    if (sizes.length > 0 && !sizes.some((s) => productSizes.has(s)))
      return false;

    const pTags = (anyP?.tags ?? []) as Array<{ name?: string }>;
    const tagNames = new Set(
      pTags.map((t) => t?.name).filter(Boolean) as string[],
    );
    if (tags.length > 0 && !tags.some((t) => tagNames.has(t))) return false;

    return true;
  });
}

type SortOption = "featured" | "price-asc" | "price-desc" | "rating-desc";
type GridCols = 2 | 3 | 4;

function sortProducts(products: Product[], sort: SortOption) {
  const arr = [...products];
  const ratingOf = (p: Product) => {
    const anyP: any = p as any;
    const r = Number(anyP?.average_rating ?? 0);
    return Number.isFinite(r) ? r : 0;
  };

  switch (sort) {
    case "price-asc":
      arr.sort(
        (a, b) =>
          (asNumberPrice(a) ?? Infinity) - (asNumberPrice(b) ?? Infinity),
      );
      return arr;
    case "price-desc":
      arr.sort(
        (a, b) =>
          (asNumberPrice(b) ?? -Infinity) - (asNumberPrice(a) ?? -Infinity),
      );
      return arr;
    case "rating-desc":
      arr.sort((a, b) => ratingOf(b) - ratingOf(a));
      return arr;
    case "featured":
    default:
      return products; // keep API order
  }
}

async function fetchProductsPage({
  limit,
  offset,
}: {
  limit: number;
  offset: number;
}): Promise<Product[]> {
  const res = await storefrontAxios.get("/api/catalog/products/storefront", {
    params: { limit, offset },
    headers: { ...(await getStoreHostHeader()) },
  });

  const d = res.data;
  const items =
    (Array.isArray(d?.data) && d.data) ||
    (Array.isArray(d?.data?.data) && d.data.data) ||
    (Array.isArray(d) && d) ||
    [];

  return items as Product[];
}

export type ShopPageProps = {
  initialProducts: Product[];
  pageSize?: number;
  /** The shop's categories, for a theme that shows them here. */
  categories?: StorefrontCategory[];
};

/** The active theme's own shop page, or the one the themes share. */
export function ShopPageClient(props: ShopPageProps) {
  const Own = useThemeComponents()?.ShopPageClient;
  return Own ? <Own {...props} /> : <SharedShopPage {...props} />;
}

function SharedShopPage({ initialProducts, pageSize = 24 }: ShopPageProps) {
  // Seeded from the URL so links like /shop?color=Copper — used by the
  // homepage's Shop by Color tiles — actually arrive filtered. Repeated
  // params are supported (?color=Stone&color=Copper).
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<ShopFiltersState>(() => ({
    colors: searchParams.getAll("color"),
    sizes: searchParams.getAll("size"),
    tags: searchParams.getAll("tag"),
    minPrice: null,
    maxPrice: null,
  }));

  // NEW: sort, on-sale, grid
  const [sort, setSort] = useState<SortOption>("featured");
  const [showOnSaleOnly, setShowOnSaleOnly] = useState(false);
  const [gridCols, setGridCols] = useState<GridCols>(3);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const container = useThemeContainer();

  // modave and venam present a deliberately plainer shop: no filter
  // collapse toggle and no on-sale checkbox. The filter sidebar itself
  // stays (and stays open, since nothing can collapse it there) — only
  // these two controls are withheld. lsahome and andrea keep both.
  const themeKey = useThemeKey();
  const showShopControls = !["modave", "venam"].includes(themeKey);

  // Venam uses the same 2/3/4 densities as every other theme, but draws
  // the control as dot grids rather than bar glyphs.
  const isVenam = themeKey === "venam";

  const {
    data,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    isLoading,
  } = useInfiniteQuery({
      queryKey: ["products", "shop", { limit: pageSize }],
      initialPageParam: 0,
      queryFn: async ({ pageParam }) =>
        fetchProductsPage({ limit: pageSize, offset: pageParam }),
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage || lastPage.length === 0) return undefined;
        const loaded = allPages.reduce((sum, page) => sum + page.length, 0);
        if (lastPage.length < pageSize) return undefined;
        return loaded;
      },

      // ✅ hydrate the first page from the server
      initialData: {
        pages: [initialProducts],
        pageParams: [0],
      },
    });

  // Loads the next page as the shopper nears the end of the grid, a
  // screen or so before they reach it. The observer is rebuilt after each
  // page lands, and a new observer reports straight away: if filters hid
  // most of what just loaded and the end is still in reach, the next page
  // follows without the shopper having to scroll. A failed page stops
  // here and waits for "Try again" rather than retrying in a loop.
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage || isFetchingNextPage || isFetchNextPageError)
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "0px 0px 800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  const allProducts = useMemo(() => (data?.pages ?? []).flat(), [data]);
  const meta = useMemo(() => buildMeta(allProducts), [allProducts]);

  const filteredProducts = useMemo(
    () => applyFilters(allProducts, filters, { showOnSaleOnly }),
    [allProducts, filters, showOnSaleOnly],
  );

  const finalProducts = useMemo(
    () => sortProducts(filteredProducts, sort),
    [filteredProducts, sort],
  );

  // Tailwind needs static class names => map
  // Rows sit further apart than columns: each card carries its name,
  // price and swatches under the photo, so an equal gap put the next
  // row's photo right against the previous row's price.
  // With the sidebar hidden there is room for one more column at each
  // density, which is the point of collapsing it — otherwise the grid
  // just gets more whitespace.
  const gridClass = !filtersOpen
    ? gridCols === 2
      ? "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-14 md:grid-cols-3"
      : gridCols === 3
        ? "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12 md:grid-cols-4"
        : "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12 md:grid-cols-5"
    : gridCols === 2
      ? "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-8 md:gap-y-14 md:grid-cols-2"
      : gridCols === 3
        ? "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12 md:grid-cols-3"
        : "grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12 md:grid-cols-4";

  const cardSize: ProductCardSize =
    gridCols === 4 ? "compact" : gridCols === 2 ? "large" : "default";

  return (
    // Width comes from the active theme rather than being hardcoded:
    // shop renders inside every theme, and with no max-width at all it
    // stretched edge to edge on lsahome while the rest of that theme
    // stayed capped at 88rem.
    <section className={`${container} space-y-6 py-12`}>
      {/* No px-5: that pushed the heading 20px right of the nav's left
          edge, so "Shop" did not line up with the logo above it. The
          container already provides the page's horizontal inset. */}
      <header className="mb-10 flex flex-col gap-3">
        <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
          Shop
        </h1>
        <p className="text-base text-muted-foreground">
          Browse products and refine with filters.
        </p>
      </header>

      {/* Collapsible on desktop: the sidebar stays non-modal so results
          update live as facets are ticked — filtering is iterative, and a
          modal sheet makes you filter blind, close, evaluate, reopen. The
          toggle is for shoppers who want the extra grid width.

          Below md the sidebar renders its own sheet, so the toggle is
          desktop-only and the grid column collapses to one. */}
      <div
        // The gap collapses with the column: a 0px column still left the
        // 32-48px gutter behind it, so hiding the filters reclaimed less
        // width than it should and the grid stayed visibly inset.
        className={`grid grid-cols-1 transition-[grid-template-columns,gap] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          filtersOpen
            ? "gap-8 lg:gap-12 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)]"
            : "gap-0 md:grid-cols-[0px_minmax(0,1fr)] lg:grid-cols-[0px_minmax(0,1fr)]"
        }`}
      >
        {/* Clipped so the column can animate to zero width without the
            sidebar's content spilling across the grid mid-transition.
            overflow-clip, not overflow-hidden: hidden makes this column
            its own scroll container, and the sidebar's sticky panel then
            sticks to it instead of the page, so it scrolled away. */}
        <div
          className={`min-w-0 overflow-clip transition-opacity duration-300 ${
            filtersOpen ? "opacity-100" : "md:pointer-events-none md:opacity-0"
          }`}
          // Hidden from assistive tech when collapsed, so a screen reader
          // does not walk a sidebar the user has put away.
          aria-hidden={!filtersOpen ? true : undefined}
        >
          <ShopFiltersSidebar
            meta={meta}
            filters={filters}
            onChange={setFilters}
          />
        </div>

        <div className="space-y-6">
          {/* NEW: controls row (left checkbox, middle grid select, right sort select) */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* left */}
            <div className="flex items-center gap-4">
              {showShopControls ? (
                <>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen((prev) => !prev)}
                    aria-expanded={filtersOpen}
                    className="hidden cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:flex"
                  >
                    <SlidersHorizontal className="size-4" aria-hidden />
                    {filtersOpen ? "Hide filters" : "Show filters"}
                  </button>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="saleOnly"
                      checked={showOnSaleOnly}
                      onCheckedChange={(v) => setShowOnSaleOnly(Boolean(v))}
                    />
                    <Label htmlFor="saleOnly" className="text-sm">
                      Show only products on sale
                    </Label>
                  </div>
                </>
              ) : null}
            </div>

            {/* middle — grid-density toggle doesn't do anything useful on
                mobile (the grid is already fixed at 2 columns there), so
                skip rendering it below md instead of showing a broken
                control. */}
            <div className="hidden items-center justify-center md:flex md:flex-1">
              {isVenam ? (
                <ViewModeToggle value={gridCols} onChange={setGridCols} />
              ) : (
                <GridDensityToggle value={gridCols} onChange={setGridCols} />
              )}
            </div>

            {/* right */}
            <div className="flex items-center justify-end gap-2">
              <Select
                value={sort}
                onValueChange={(v) => setSort(v as SortOption)}
              >
                <SelectTrigger className="w-60">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="price-asc">
                    <span className="inline-flex items-center gap-2">
                      <FaSortAmountUpAlt /> Price: low to high
                    </span>
                  </SelectItem>
                  <SelectItem value="price-desc">
                    <span className="inline-flex items-center gap-2">
                      <FaSortAmountDownAlt /> Price: high to low
                    </span>
                  </SelectItem>
                  <SelectItem value="rating-desc">
                    <span className="inline-flex items-center gap-2">
                      <FaStar /> Average rating
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading && initialProducts.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              Loading products…
            </div>
          ) : (
            <>
              <div className={gridClass}>
                {finalProducts.map((p) => (
                  <ProductCardSwitch
                    size={cardSize}
                    key={p.id}
                    id={p.id}
                    name={p.name}
                    slug={p.slug}
                    imageSrc={p.images?.[0]?.src ?? null}
                    hoverImageSrc={p.images?.[1]?.src ?? null}
                    priceHtml={(p as any)?.price_html ?? null}
                    averageRating={Number((p as any)?.average_rating ?? 0)}
                    ratingCount={Number((p as any)?.rating_count ?? 0)}
                    quickViewProduct={p}
                    regularPrice={(p as any)?.regular_price}
                    salePrice={(p as any)?.sale_price}
                    onSale={Boolean((p as any)?.on_sale)}
                    inStock={isProductInStock(p)}
                  />
                ))}
              </div>

              {isFetchNextPageError ? (
                <div className="flex flex-col items-center gap-3 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Couldn&apos;t load more products.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fetchNextPage()}
                  >
                    Try again
                  </Button>
                </div>
              ) : (
                <p
                  role="status"
                  className="pt-4 text-center text-sm text-muted-foreground"
                >
                  {isFetchingNextPage ? "Loading more products…" : null}
                </p>
              )}
            </>
          )}

          {/* What the scroll watches: nearing it loads the next page. */}
          <div ref={loadMoreRef} aria-hidden />
        </div>
      </div>
    </section>
  );
}
