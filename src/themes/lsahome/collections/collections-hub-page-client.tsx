/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { TextReveal } from "@/shared/animations/text-reveal";
import {
  RevealGroup,
  RevealItem,
  ScrollReveal,
} from "@/shared/animations/scroll-reveal";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { CategoryBrowserSection } from "@/themes/lsahome/home/blocks/category-browser/category-browser";
import { LSAHOME_SHOP_BY_ROOM_COMPACT } from "@/themes/lsahome/data/shop-by-room";
import { CollectionFiltersSidebar } from "@/features/Collections/ui/collection-filters";
import {
  applyCollectionFilters,
  CollectionFiltersState,
  CollectionSortOption,
  getCollectionFilterMeta,
  sortCollectionProducts,
} from "@/features/Collections/actions/filters";

type HubParent = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  afterContentHtml?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
};

type HubCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  afterContentHtml?: string | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
};

type HubGroup = { category: HubCategory; products: any[] };

type ExploreMoreItem = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
};

/**
 * lsahome's own collections hub — a parent category (e.g. "Bath") with a
 * pill row for its OWN children (e.g. Towels/Bath Mats/Robes — not
 * sibling top-level categories) that filters a single flat product grid,
 * plus the same results-count/sort toolbar and filters sidebar as the
 * single-collection page, and an "Explore More" room-style grid at the
 * bottom.
 */
export function CollectionsHubPageClient({
  slug,
  parent,
  groups,
  exploreMore,
  storeName,
}: {
  slug: string;
  parent: HubParent;
  groups: HubGroup[];
  exploreMore: ExploreMoreItem[];
  storeName: string;
  // Kept in the prop shape for parity with modave's version (shared via
  // the theme-dispatch facade's ComponentProps type) — lsahome's pill row
  // no longer needs it now that the promo strip isn't part of the sticky
  // header, but the facade still passes it.
  config?: unknown;
}) {
  const title = parent?.name ?? slug;
  // The promo strip above the header scrolls away independently now (only
  // the nav row is sticky), so this pill row always sits flush under just
  // the nav row's own height, regardless of whether the strip is shown.
  //
  // These MUST track site-header's `h-12 md:h-14`. They were top-16
  // md:top-20 against the old h-16 md:h-20 header, and when that
  // shrank the stale offset left an 8px/16px gap of page showing
  // between the two sticky bars.
  const pillRowTopClassName = "top-12 md:top-14";
  const nonEmptyGroups = useMemo(
    () => groups.filter((g) => g.products?.length),
    [groups],
  );

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const resultsTopRef = useRef<HTMLDivElement | null>(null);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(
    null,
  );
  const scrollToSection = (categorySlug: string | null) => {
    setActiveCategorySlug(categorySlug);
    const target = categorySlug
      ? sectionRefs.current[categorySlug]
      : resultsTopRef.current;
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const els = Object.entries(sectionRefs.current).filter(([, el]) => el);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (visible) {
          const slug = els.find(([, el]) => el === visible.target)?.[0];
          if (slug) setActiveCategorySlug(slug);
        }
      },
      { rootMargin: "-160px 0px -60% 0px", threshold: 0 },
    );

    els.forEach(([, el]) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [nonEmptyGroups]);
  const [sortBy, setSortBy] = useState<CollectionSortOption>("featured");
  const [filters, setFilters] = useState<CollectionFiltersState>({
    colors: [],
    sizes: [],
    tags: [],
    availability: [],
    minPrice: "",
    maxPrice: "",
  });

  const allProducts = useMemo(
    () => nonEmptyGroups.flatMap((g) => g.products),
    [nonEmptyGroups],
  );

  const meta = useMemo(
    () => getCollectionFilterMeta(allProducts),
    [allProducts],
  );

  const filteredProducts = useMemo(
    () =>
      sortCollectionProducts(
        applyCollectionFilters(allProducts, filters),
        sortBy,
      ),
    [allProducts, filters, sortBy],
  );

  // Re-group the filtered/sorted results back under their category
  // headings — filters/sort apply within each group, and every group
  // stays visible (pills are scroll-to-section anchors, not filters).
  const filteredGroups = useMemo(() => {
    return nonEmptyGroups
      .map((g) => ({
        category: g.category,
        products: filteredProducts.filter((p) =>
          g.products.some((gp: any) => gp.id === p.id),
        ),
      }))
      .filter((g) => g.products.length > 0);
  }, [nonEmptyGroups, filteredProducts]);

  const hasFilters =
    (meta.allColors?.length ?? 0) > 0 ||
    (meta.allSizes?.length ?? 0) > 0 ||
    (meta.allTags?.length ?? 0) > 0;

  const exploreMoreRef = useRef<HTMLDivElement>(null);
  const scrollExploreMore = (direction: "left" | "right") => {
    const el = exploreMoreRef.current;
    if (!el) return;
    const tileWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 16
      : el.clientWidth / 2;
    el.scrollBy({
      left: direction === "left" ? -tileWidth : tileWidth,
      behavior: "smooth",
    });
  };

  const groupedGrid = (
    <div className="space-y-12">
      {filteredGroups.map((g) => (
        <div
          key={g.category.id}
          ref={(el) => {
            sectionRefs.current[g.category.slug] = el;
          }}
          className="scroll-mt-32"
        >
          <ScrollReveal distance={24} duration={0.65}>
            <ProductRail
              title={g.category.name}
              products={g.products}
              layout="rail"
              sectionClassName=""
              showItemCount
              cardsPerRow={3}
            />
          </ScrollReveal>
        </div>
      ))}
    </div>
  );

  const description =
    parent?.metaDescription ??
    parent?.description ??
    `Discover our ${title.toLowerCase()} collection at ${storeName} — thoughtfully crafted for everyday luxury.`;

  const breadcrumbItems = useMemo(
    () => [{ label: "Home", href: "/" }, { label: title }],
    [title],
  );

  const totalCount = nonEmptyGroups.reduce(
    (sum, g) => sum + (g.products?.length ?? 0),
    0,
  );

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
            <TextReveal
              as="h1"
              trigger="mount"
              className="font-heading text-3xl md:text-4xl font-semibold text-foreground"
            >
              {title}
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

      {/* Pill row — this hub's OWN children, with counts. Selecting a pill
          scrolls down to that child category's section below. */}
      {groups.length > 0 ? (
        <div
          style={{ scrollbarWidth: "none" }}
          className={`sticky ${pillRowTopClassName} z-30 bg-background border-b mx-auto w-full overflow-x-auto py-3 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`}
        >
          <div className="mx-auto w-[95%] max-w-352">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollToSection(null)}
                className={`shrink-0 rounded-full px-4 py-2 text-base font-medium transition-colors ${
                  activeCategorySlug === null
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
                style={
                  activeCategorySlug === null
                    ? undefined
                    : { backgroundColor: "oklch(0.966 0.004 56.4)" }
                }
              >
                All Products{" "}
                <span className="ml-2 text-xs opacity-60">{totalCount}</span>
              </button>
              {groups.map((g) => {
                const active = activeCategorySlug === g.category.slug;
                return (
                  <button
                    key={g.category.id}
                    type="button"
                    onClick={() => scrollToSection(g.category.slug)}
                    className={`shrink-0 rounded-full px-4 py-2 text-base font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-muted"
                    }`}
                    style={
                      active
                        ? undefined
                        : { backgroundColor: "oklch(0.966 0.004 56.4)" }
                    }
                  >
                    {g.category.name}
                    <span className="ml-2 text-xs opacity-60">
                      {g.products?.length ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <CategoryBrowserSection config={LSAHOME_SHOP_BY_ROOM_COMPACT} />

      <section
        ref={resultsTopRef}
        className="mx-auto w-[95%] max-w-352 pt-6 pb-2 scroll-mt-32"
      >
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
            {groupedGrid}
          </div>
        ) : (
          groupedGrid
        )}
      </section>

      {/* Explore More — room-style tile grid, matches lsahome's
          category-browser visual treatment */}
      {exploreMore?.length ? (
        <section className="w-[95%] mx-auto max-w-352 py-14 mt-20">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground">
              Explore More
            </h2>

            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                aria-label="Scroll left"
                onClick={() => scrollExploreMore("left")}
                className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll right"
                onClick={() => scrollExploreMore("right")}
                className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={exploreMoreRef}
            style={{ scrollbarWidth: "none" }}
            className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid md:gap-6 md:overflow-visible md:grid-cols-2 lg:grid-cols-3"
          >
            {exploreMore.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={`/collections/${item.slug}`}
                className="group relative block aspect-3/4 w-[calc(50%-0.5rem)] shrink-0 snap-start overflow-hidden md:w-auto md:shrink"
              >
                <Image
                  src={item.imageUrl ?? ""}
                  alt={item.name}
                  fill
                  sizes="(min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/35" />
                <div className="absolute inset-0 flex items-end justify-center pb-6">
                  <p className="text-white font-semibold">{item.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {parent?.afterContentHtml ? (
        <div className="mx-auto mt-12 w-[95%] max-w-352 border-t pt-8 pb-14">
          <CategoryAfterContent
            html={parent.afterContentHtml}
            ui={{}}
            className="mt-0"
          />
        </div>
      ) : null}
    </div>
  );
}
