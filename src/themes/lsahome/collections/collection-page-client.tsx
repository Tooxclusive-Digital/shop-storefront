"use client";

import { useMemo, useState } from "react";
import type { Product, WooCategory } from "@/features/Products/types/products";
import { CollectionFiltersSidebar } from "@/features/Collections/ui/collection-filters";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import {
  applyCollectionFilters,
  CollectionFiltersState,
  CollectionSortOption,
  getCollectionFilterMeta,
  sortCollectionProducts,
} from "@/features/Collections/actions/filters";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { CollectionsPageConfigV1 } from "@/config/types/pages/Collections/collections-page.types";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { TextReveal } from "@/shared/animations/text-reveal";
import { RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";
import { CategoryBrowserSection } from "@/themes/lsahome/home/blocks/category-browser/category-browser";
import { LSAHOME_SHOP_BY_ROOM_COMPACT } from "@/themes/lsahome/data/shop-by-room";

interface CollectionPageClientProps {
  category: WooCategory & {
    description?: string | null;
    afterContentHtml?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    imageUrl?: string | null;
    imageAltText?: string | null;
  };
  products: Product[];
  collectionsConfig?: CollectionsPageConfigV1;
}

/**
 * lsahome's own single-collection page — same structure/behavior as
 * modave's (breadcrumb, title, filters sidebar, flat product grid) with
 * lsahome's own ProductRail/ProductCard, plus a "Shop by Room" cross-sell
 * section at the bottom. No pill row, no per-child grouping — this is a
 * flat collection, not a hub (see collections-hub-page-client.tsx for
 * that pattern).
 */
export function CollectionPageClient({
  category,
  products,
  collectionsConfig,
}: CollectionPageClientProps) {
  const meta = useMemo(() => getCollectionFilterMeta(products), [products]);

  const [filters, setFilters] = useState<CollectionFiltersState>({
    colors: [],
    sizes: [],
    tags: [],
    availability: [],
    minPrice: "",
    maxPrice: "",
  });
  const [sortBy, setSortBy] = useState<CollectionSortOption>("featured");

  const filteredProducts = useMemo(
    () =>
      sortCollectionProducts(applyCollectionFilters(products, filters), sortBy),
    [products, filters, sortBy],
  );

  const description =
    (category?.metaDescription ?? category?.description ?? undefined) ||
    undefined;

  const afterHtml = (category?.afterContentHtml ?? undefined) || undefined;

  const breadcrumbItems = useMemo(
    () => [
      { label: "Home", href: "/" },
      { label: category?.name ?? "Collection" },
    ],
    [category?.name],
  );

  const hasFilters =
    (meta.allColors?.length ?? 0) > 0 ||
    (meta.allSizes?.length ?? 0) > 0 ||
    (meta.allTags?.length ?? 0) > 0;

  return (
    <div className="w-full">
      <div
        className="border-b"
        style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
      >
        <header className="mx-auto w-[95%] max-w-352 flex flex-col gap-2 pt-5 pb-6 md:pt-6 md:pb-7">
          <Breadcrumb items={breadcrumbItems} />

          <RevealGroup
            className="flex flex-col gap-1"
            stagger={0.08}
            trigger="mount"
          >
            {/* trigger="mount": the header is above the fold, so an
                in-view trigger would have already fired before the user
                can see it settle. */}
            <TextReveal
              as="h1"
              trigger="mount"
              className="font-heading text-3xl md:text-4xl font-semibold text-foreground"
            >
              {category?.name ?? ""}
            </TextReveal>

            {description ? (
              <RevealItem>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  {description}
                </p>
              </RevealItem>
            ) : null}
          </RevealGroup>
        </header>
      </div>

      <CategoryBrowserSection config={LSAHOME_SHOP_BY_ROOM_COMPACT} />

      <section className="mx-auto w-[95%] max-w-[88rem] pt-6 pb-2 border-t">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "Result" : "Results"}
          </span>
          <div className="flex items-center gap-2">
            <label className="hidden sm:inline text-xs font-medium text-muted-foreground">
              Sort By:
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as CollectionSortOption)
              }
              className="border border-muted bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-foreground/30"
            >
              <option value="featured">Featured</option>
              <option value="alpha-asc">Alphabetically, A-Z</option>
              <option value="alpha-desc">Alphabetically, Z-A</option>
              <option value="price-asc">Price, Low to High</option>
              <option value="price-desc">Price, High to Low</option>
            </select>
          </div>
        </div>

        {hasFilters ? (
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[260px_minmax(0,1fr)]">
            <CollectionFiltersSidebar
              meta={meta}
              filters={filters}
              onChange={setFilters}
            />
            {/* Three across, not four: the 260px sidebar beside this
                leaves ~1460px, and a fourth card there would be
                narrower than the filter panel next to it. */}
            <ProductRail
              products={filteredProducts}
              layout="wrap"
              sectionClassName=""
              cardsPerRow={3}
            />
          </div>
        ) : (
          // sectionClassName="" like the filtered branch above: the rail
          // defaults to its own w-[95%] max-w-[88rem] container, and the
          // <section> wrapping this already has one — so without it the
          // grid rendered at 95% of 95% and lost ~91px at 1920, plus a
          // second helping of py-14.
          <ProductRail
            products={filteredProducts}
            layout="wrap"
            sectionClassName=""
          />
        )}
      </section>

      {afterHtml ? (
        // mt-12 above the rule: pt-6 only spaced the content BELOW it,
        // so the border itself sat hard against the last row of cards.
        <div className="mx-auto mt-12 w-[95%] max-w-[88rem] border-t pt-8 pb-14">
          <CategoryAfterContent
            html={afterHtml}
            ui={collectionsConfig?.ui}
            className="mt-0"
          />
        </div>
      ) : null}
    </div>
  );
}
