"use client";

import { useMemo, useState } from "react";
import type { Product, WooCategory } from "@/features/Products/types/products";
import { CollectionFiltersSidebar } from "@/features/Collections/ui/collection-filters";
import { ProductRail } from "@/themes/greysteed/product/ProductRail/product-rail";
import {
  applyCollectionFilters,
  CollectionFiltersState,
  getCollectionFilterMeta,
} from "@/features/Collections/actions/filters";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { CollectionsPageConfigV1 } from "@/config/types/pages/Collections/collections-page.types";
import { Breadcrumb } from "@/shared/seo/breadcrumb";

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
  collectionsConfig?: CollectionsPageConfigV1; // keep for UI-only (optional)
}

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
    <section className="mx-auto w-[95%] space-y-6 py-8">
      <header className="flex flex-col gap-2 px-5">
        <Breadcrumb items={breadcrumbItems} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h1 className="md:text-4xl text-lg font-semibold text-primary">
            {category?.name}
          </h1>

          {description ? (
            <div className="md:w-1/2">
              <p className="text-primary md:text-base text-xs font-medium">
                {description}
              </p>
            </div>
          ) : null}
        </div>
      </header>

      {hasFilters ? (
        <div className="grid grid-cols-1 gap-16 md:grid-cols-[260px_minmax(0,1fr)]">
          <CollectionFiltersSidebar
            meta={meta}
            filters={filters}
            onChange={setFilters}
          />
          <ProductRail
            products={filteredProducts}
            sectionClassName="py-8"
            layout="wrap"
          />
        </div>
      ) : (
        <div>
          {/* No sidebar: the grid has the full width, so 4 across rather
              than 3 oversized cards. */}
          <ProductRail
            products={filteredProducts}
            sectionClassName="w-full"
            layout="wrap"
            wrapColumns={4}
          />
        </div>
      )}

      {afterHtml ? (
        <div className="border-t">
          <CategoryAfterContent html={afterHtml} ui={collectionsConfig?.ui} />
        </div>
      ) : null}
    </section>
  );
}
