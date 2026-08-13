/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductRailSkeleton } from "@/features/Products/ui/ProductRail/product-rail-skeleton";
import { ProductRail } from "@/themes/lsahome/product/ProductRail/product-rail";
import { Breadcrumb } from "@/themes/lsahome/collections/breadcrumb";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { CategoryBrowserSection } from "@/themes/lsahome/home/blocks/category-browser/category-browser";
import { LSAHOME_SHOP_BY_ROOM_COMPACT } from "@/themes/lsahome/data/shop-by-room";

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
 * sibling top-level categories) that filters which product rail is shown,
 * plus an "Explore More" room-style grid at the bottom.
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
  config: any;
}) {
  const title = parent?.name ?? slug;
  const nonEmptyGroups = useMemo(
    () => groups.filter((g) => g.products?.length),
    [groups],
  );

  const [activeSlug, setActiveSlug] = useState<string>("all");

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

  const visibleGroups =
    activeSlug === "all"
      ? nonEmptyGroups
      : nonEmptyGroups.filter((g) => g.category.slug === activeSlug);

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
              {title}
            </h1>

            {description ? (
              <p className="max-w-2xl text-base md:text-lg text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </header>
      </div>

      {/* Pill row — this hub's OWN children, with counts */}
      {groups.length > 0 ? (
        <div
          style={{ scrollbarWidth: "none" }}
          className="mx-auto w-[95%] max-w-7xl overflow-x-auto pt-4 pb-4 mb-2 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveSlug("all")}
              className={`shrink-0 px-4 py-2 text-base font-medium transition-colors ${
                activeSlug === "all"
                  ? "bg-foreground text-background"
                  : "text-foreground hover:bg-muted"
              }`}
              style={
                activeSlug === "all"
                  ? undefined
                  : { backgroundColor: "oklch(0.966 0.004 56.4)" }
              }
            >
              All Products <span className="ml-1 opacity-60">{totalCount}</span>
            </button>
            {groups.map((g) => (
              <button
                key={g.category.id}
                type="button"
                onClick={() => setActiveSlug(g.category.slug)}
                className={`shrink-0 px-4 py-2 text-base font-medium transition-colors ${
                  activeSlug === g.category.slug
                    ? "bg-foreground text-background"
                    : "text-foreground hover:bg-muted"
                }`}
                style={
                  activeSlug === g.category.slug
                    ? undefined
                    : { backgroundColor: "oklch(0.966 0.004 56.4)" }
                }
              >
                {g.category.name}
                <span className="ml-1 opacity-60">
                  {g.products?.length ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <CategoryBrowserSection config={LSAHOME_SHOP_BY_ROOM_COMPACT} />

      <div className="space-y-4 py-4">
        {visibleGroups.map(({ category, products }) => (
          <Suspense
            key={category.id}
            fallback={
              <ProductRailSkeleton sectionClassName="w-[95%] mx-auto max-w-7xl py-8" />
            }
          >
            <ProductRail
              title={category.name}
              products={products}
              sectionClassName="w-[95%] mx-auto max-w-7xl py-8"
              showItemCount
            />
          </Suspense>
        ))}
      </div>

      {/* Explore More — room-style tile grid, matches lsahome's
          category-browser visual treatment */}
      {exploreMore?.length ? (
        <section className="w-[95%] mx-auto max-w-7xl py-14">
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
                className="group relative block aspect-[3/4] w-[calc(50%-0.5rem)] shrink-0 snap-start overflow-hidden md:w-auto md:shrink"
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
        <div className="mx-auto w-[95%] max-w-7xl border-t pt-6 pb-14">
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
