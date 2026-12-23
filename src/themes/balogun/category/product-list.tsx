"use client";

import Link from "next/link";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { CollectionsPageConfigV1 } from "@/config/types/pages/Collections/collections-page.types";
import { SortSelect } from "../../adire/category/category-bar";
import { CategoryWords } from "../../adire/category/category-words";
import { leftOut } from "../../adire/category/left-out";
import { More } from "../../adire/category/photo-grid";
import type { ProductList as List } from "../../adire/category/use-product-list";
import { SORTS } from "../../adire/lib/category-filters";
import { categoryHref } from "../../adire/lib/categories";
import {
  cardCorners,
  container,
  heading,
  outlineButton,
  pill,
  slides,
  textLink,
} from "../lib/styles";
import { ProductGrid } from "../product/product-row";
import { ProductCardSkeleton } from "../product/product-skeletons";
import { FilterSheet } from "./filter-sheet";
import { Filters } from "./filters";

const chip =
  "inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-secondary pr-2.5 pl-4 text-[15px] font-semibold whitespace-nowrap text-secondary-foreground hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground max-lg:min-h-11 touch:min-h-11";

/** The categories inside this one, to go into. */
function Inside({ family, slug }: Pick<List, "family" | "slug">) {
  if (!family) return null;
  // Its own page has its name at the top already.
  const links = slug === family.parent.slug ? [] : [family.parent];
  return (
    <nav
      aria-label="Categories"
      className={`max-lg:-mx-3.5 max-lg:mt-3 max-lg:px-3.5 max-md:-mx-3.5 md:max-lg:-mx-6 md:max-lg:px-6 lg:max-w-[62%] ${slides}`}
    >
      <ul className="flex gap-2 lg:flex-wrap lg:justify-end lg:gap-2.5 lg:p-0.5">
        {[...links, ...family.children].map((c) => (
          <li key={c.id}>
            <Link
              href={categoryHref(c)}
              aria-current={c.slug === slug ? "page" : undefined}
              className={pill(c.slug === slug)}
            >
              {c === family.parent ? `All ${c.name.toLowerCase()}` : c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * A page of products: its name, the filters down the left on a laptop or
 * behind a button on a phone, and the products four across.
 */
export function ProductList({
  list,
  name,
  description,
  inside = true,
  empty,
  afterHtml,
  ui,
}: {
  list: List;
  name: React.ReactNode;
  description?: React.ReactNode;
  /** Show the categories inside this one. */
  inside?: boolean;
  /** For when there is nothing here even without a filter. */
  empty?: React.ReactNode;
  afterHtml?: string | null;
  ui?: CollectionsPageConfigV1["ui"];
}) {
  const {
    top,
    setBand,
    sheet,
    openSheet,
    onSheet,
    hasMore,
    loading,
    failed,
    loadMore,
    choices,
    picked,
    narrowed,
    shown,
    slug,
    family,
    found,
    total,
    counted,
    change,
    changeAndShow,
    clear,
    chips,
    canFilter,
    canSee,
  } = list;
  const left = total - shown.length;
  const waiting = !shown.length && hasMore && !failed;
  const withFilters = canFilter || narrowed;
  const products = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;
  const howMany = narrowed
    ? `${shown.length} of ${products(total)}`
    : counted && total
      ? products(total)
      : null;
  const sort =
    found > 1 || picked.sort !== "featured"
      ? {
          value: picked.sort,
          byPrice: canSee,
          onChange: (value: typeof picked.sort) =>
            changeAndShow({ ...picked, sort: value }),
        }
      : null;
  const sorted = SORTS.find((s) => s.value === picked.sort)?.label;

  const taken = chips.map((c) => (
    <button
      key={c.key}
      type="button"
      aria-label={`${c.label}, remove`}
      onClick={() => changeAndShow(c.without)}
      className={chip}
    >
      {c.label}
      <X className="size-4" strokeWidth={1.8} aria-hidden />
    </button>
  ));
  const showAll = (
    <button type="button" onClick={clear} className={outlineButton}>
      Show all {total}
    </button>
  );
  const filters = (
    <Filters
      choices={choices}
      picked={picked}
      counted={!hasMore}
      onChange={change}
    />
  );

  return (
    <div className="bg-background pb-6 text-[15px] leading-[1.45] text-foreground lg:pb-14">
      <div className={`${container} pt-4 lg:pt-7`}>
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-4">
              <h1
                className={`${heading} min-w-0 text-[32px] leading-none tracking-[-0.02em] break-words lg:text-[46px]`}
              >
                {name}
              </h1>
              {howMany ? (
                <p
                  aria-live="polite"
                  className="shrink-0 text-muted-foreground lg:hidden"
                >
                  {howMany}
                </p>
              ) : null}
            </div>
            {description ? (
              <div className="mt-2 max-w-[70ch] text-[16px]">{description}</div>
            ) : null}
          </div>
          {inside ? <Inside family={family} slug={slug} /> : null}
        </div>
      </div>

      <div ref={top} className="scroll-mt-[var(--balogun-header,0px)]" />
      {withFilters || sort ? (
        <div
          className={`sticky top-[var(--balogun-header,0px)] z-20 mt-1 flex gap-2 bg-background px-3.5 pt-2.5 pb-3 md:px-6 lg:hidden ${slides}`}
        >
          {withFilters ? (
            <button type="button" onClick={openSheet} className={pill(true)}>
              <SlidersHorizontal
                className="size-[18px]"
                strokeWidth={1.8}
                aria-hidden
              />
              <span>
                Filters
                {chips.length ? `, ${chips.length}` : null}
                {chips.length ? <span className="sr-only"> picked</span> : null}
              </span>
            </button>
          ) : null}
          {sort ? (
            <SortSelect sort={sort} className={`${pill()} gap-1.5! pr-3!`}>
              {picked.sort === "featured" ? "Sort by" : sorted}
            </SortSelect>
          ) : null}
          {taken}
        </div>
      ) : null}

      <div
        className={`${container} ${
          withFilters
            ? "lg:mt-7 lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-9"
            : "lg:mt-7"
        }`}
      >
        {withFilters ? (
          <aside
            aria-label="Filters"
            // The rest of a long list is only fetched for someone who is
            // about to narrow it.
            onPointerEnter={() => setBand(true)}
            onFocus={() => setBand(true)}
            className="hidden self-start lg:sticky lg:top-[calc(var(--balogun-header,0px)+0.5rem)] lg:block lg:max-h-[calc(100dvh-var(--balogun-header,0px)-1rem)] lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden"
          >
            <div className="flex h-12 items-center justify-between">
              <h2 className={`${heading} text-[20px]`}>Filters</h2>
              {narrowed ? (
                <button
                  type="button"
                  onClick={clear}
                  className={`${textLink} min-h-10 cursor-pointer touch:min-h-11`}
                >
                  Clear all
                </button>
              ) : null}
            </div>
            {filters}
          </aside>
        ) : null}

        <section aria-label="Products" className="min-w-0">
          <div className="mb-3.5 hidden min-h-12 items-center justify-between gap-6 lg:flex">
            <div className="flex flex-wrap items-center gap-2">
              {howMany ? (
                <p aria-live="polite" className="mr-2.5 text-[16px] font-bold">
                  {howMany}
                </p>
              ) : null}
              {taken}
            </div>
            {sort ? (
              <label className="flex shrink-0 items-center gap-2.5">
                Sort by
                <span className="relative">
                  <select
                    value={picked.sort}
                    onChange={(e) =>
                      sort.onChange(e.target.value as typeof picked.sort)
                    }
                    className="h-11 cursor-pointer appearance-none rounded-[var(--radius)] border border-foreground/35 bg-background pr-9 pl-3.5 font-semibold hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    {SORTS.filter(
                      (s) => canSee || !s.value.startsWith("price"),
                    ).map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                  />
                </span>
              </label>
            ) : null}
          </div>

          {shown.length ? (
            <ProductGrid products={shown} columns={withFilters ? 4 : 6} />
          ) : waiting ? (
            <div
              aria-hidden
              className="grid grid-cols-2 gap-x-3 gap-y-[22px] md:grid-cols-4 lg:gap-x-[18px]"
            >
              {[0, 1, 2, 3].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : narrowed ? (
            <div className="py-10 lg:py-14">
              <p className={`${heading} text-[24px] leading-[1.2]`}>
                Nothing here has all of that
              </p>
              <p className="mt-2 mb-5 text-[16px]">
                Take off a filter to see more.
              </p>
              {showAll}
            </div>
          ) : failed ? null : (
            (empty ?? <p className="py-10 text-[16px]">Nothing here yet.</p>)
          )}

          {hasMore ? (
            <>
              <More failed={failed} onMore={loadMore} />
              <p role="status" className="sr-only">
                {loading ? "Loading more products" : ""}
              </p>
            </>
          ) : narrowed && shown.length && left > 0 ? (
            <div
              className={`mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 bg-secondary p-[18px] text-secondary-foreground lg:mt-9 lg:px-6 lg:py-5 ${cardCorners}`}
            >
              <p className="text-[16px]">
                <span className="font-bold">
                  {leftOut(left, picked, choices.options)}.
                </span>{" "}
                {chips.length === 1
                  ? "Take off the filter to see them."
                  : "Take off the filters to see them."}
              </p>
              {showAll}
            </div>
          ) : null}
        </section>
      </div>

      <div className={container}>
        <CategoryWords html={afterHtml} ui={ui} />
      </div>

      <FilterSheet
        open={sheet}
        onOpenChange={onSheet}
        count={shown.length}
        onClear={narrowed ? clear : undefined}
      >
        {filters}
      </FilterSheet>
    </div>
  );
}
