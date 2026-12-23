"use client";

import Link from "next/link";
import { ChevronDown, ListFilter, Minus, Plus } from "lucide-react";
import { categoryHref, type categoryFamily } from "../lib/categories";
import { SORTS, type Sort } from "../lib/category-filters";
import { container } from "../lib/styles";

type Family = {
  parent: { id: string; slug: string; name: string };
  children: NonNullable<ReturnType<typeof categoryFamily>>["children"];
};

/**
 * The categories inside this one. A row to swipe on a phone; on a laptop
 * it is the left of the bar.
 */
export function CategoryLinks({
  family,
  slug,
  phone = false,
}: {
  family: Family;
  slug: string;
  phone?: boolean;
}) {
  const links = [
    { ...family.parent, label: "All" },
    ...family.children.map((c) => ({ ...c, label: c.name })),
  ];
  return (
    <nav
      aria-label={`Inside ${family.parent.name}`}
      className={phone ? "lg:hidden" : "hidden min-w-0 flex-1 lg:block"}
    >
      <ul
        className={`flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          phone ? "gap-5.5 px-4 md:px-8" : "gap-7"
        }`}
      >
        {links.map((c) => {
          const current = c.slug === slug;
          return (
            <li key={c.id} className="shrink-0">
              <Link
                href={categoryHref(c)}
                aria-current={current ? "page" : undefined}
                className={`flex h-12 items-center border-b-2 lg:h-16 ${
                  current
                    ? "border-foreground font-medium"
                    : "border-transparent underline-offset-[6px] hover:underline"
                }`}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Filter and Sort, which stay under the header as the page scrolls. */
export function CategoryBar({
  links,
  filter,
  sort,
}: {
  links: React.ReactNode;
  filter: {
    count: number;
    bandOpen: boolean;
    onBand: () => void;
    onSheet: () => void;
  } | null;
  sort: {
    value: Sort;
    byPrice: boolean;
    onChange: (sort: Sort) => void;
  } | null;
}) {
  const half =
    "flex h-13 flex-1 items-center justify-center gap-2.5 font-medium";
  const picked = filter?.count ? (
    <span>
      , {filter.count}
      <span className="sr-only"> picked</span>
    </span>
  ) : null;

  return (
    <div className="sticky top-[var(--adire-header,0px)] z-20 bg-background">
      {filter || sort ? (
        <div className="flex divide-x divide-border border-b border-border lg:hidden">
          {filter ? (
            <button
              type="button"
              onClick={filter.onSheet}
              className={`${half} cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground`}
            >
              <span>Filter{picked}</span>
              <ListFilter className="size-[18px]" strokeWidth={1.5} />
            </button>
          ) : null}
          {sort ? (
            <SortSelect sort={sort} className={half}>
              {sort.value === "featured"
                ? "Sort"
                : SORTS.find((s) => s.value === sort.value)?.label}
            </SortSelect>
          ) : null}
        </div>
      ) : null}

      <div className={`${container} hidden lg:block`}>
        <div className="flex h-16 items-center justify-between gap-10 border-b border-border">
          {links}
          {filter ? (
            <button
              type="button"
              aria-expanded={filter.bandOpen}
              aria-controls="category-filters"
              onClick={filter.onBand}
              className="flex h-11 shrink-0 cursor-pointer items-center gap-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              <span>Filter{picked}</span>
              {filter.bandOpen ? (
                <Minus className="size-[18px]" strokeWidth={1.5} />
              ) : (
                <Plus className="size-[18px]" strokeWidth={1.5} />
              )}
            </button>
          ) : null}
          {sort ? (
            <SortSelect
              sort={sort}
              className="ml-auto flex h-11 shrink-0 items-center gap-2"
            >
              Sort by{" "}
              <span className="font-medium">
                {SORTS.find((s) => s.value === sort.value)?.label}
              </span>
            </SortSelect>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** The device's own list, laid invisibly over the words. */
export function SortSelect({
  sort,
  className,
  children,
}: {
  sort: { value: Sort; byPrice: boolean; onChange: (sort: Sort) => void };
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative has-[select:focus-visible]:outline-2 has-[select:focus-visible]:-outline-offset-2 has-[select:focus-visible]:outline-foreground ${className}`}
    >
      <span aria-hidden>{children}</span>
      <ChevronDown className="size-[18px]" strokeWidth={1.5} aria-hidden />
      <select
        aria-label="Sort by"
        value={sort.value}
        onChange={(e) => sort.onChange(e.target.value as Sort)}
        className="absolute inset-0 size-full cursor-pointer text-[16px] opacity-0"
      >
        {SORTS.filter((s) => sort.byPrice || !s.value.startsWith("price")).map(
          (s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ),
        )}
      </select>
    </div>
  );
}
