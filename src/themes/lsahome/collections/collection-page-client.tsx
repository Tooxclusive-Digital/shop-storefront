"use client";

import { useMemo, useState } from "react";
import type { Product, WooCategory } from "@/features/Products/types/products";
import { CollectionFiltersSidebar } from "@/features/Collections/ui/collection-filters";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import {
  applyCollectionFilters,
  CollectionFiltersState,
  getCollectionFilterMeta,
} from "@/features/Collections/actions/filters";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { CollectionsPageConfigV1 } from "@/config/types/pages/Collections/collections-page.types";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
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
  });

  const filteredProducts = useMemo(
    () => applyCollectionFilters(products, filters),
    [products, filters],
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
        <header className="mx-auto w-[95%] max-w-7xl flex flex-col gap-3 pt-8 pb-10 md:pt-10 md:pb-12">
          <Breadcrumb items={breadcrumbItems} />

          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-foreground">
              {category?.name}
            </h1>

            {description ? (
              <p className="max-w-2xl text-base md:text-lg text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </header>
      </div>

      <section className="mx-auto w-[95%] max-w-7xl pt-10 pb-2">
        {hasFilters ? (
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[260px_minmax(0,1fr)]">
            <CollectionFiltersSidebar
              meta={meta}
              filters={filters}
              onChange={setFilters}
            />
            <ProductRail products={filteredProducts} layout="wrap" />
          </div>
        ) : (
          <ProductRail products={filteredProducts} layout="wrap" />
        )}
      </section>

      <CategoryBrowserSection config={LSAHOME_SHOP_BY_ROOM_COMPACT} />

      {afterHtml ? (
        <div className="mx-auto w-[95%] max-w-7xl border-t pt-6 pb-14">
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
