"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { FacadeComponents } from "@/themes/theme-client-context";
import { useDisplayPriceDisplay } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import type { ShopPageProps } from "@/features/Shop/ui/shop-page-client";
import {
  ALL_PRODUCTS,
  categoryFamily,
  otherCategories,
  shopFamily,
} from "../lib/categories";
import {
  isNarrowed,
  optionFilters,
  passes,
  priceBounds,
  readPicked,
  sortProducts,
  writePicked,
  type Picked,
} from "../lib/category-filters";
import { container, outlineButton, textLink } from "../lib/styles";
import { wholeAmounts } from "../product/product-price";
import { CategoryBar, CategoryLinks } from "./category-bar";
import { CategoryHead } from "./category-head";
import { CategoryWords } from "./category-words";
import { FilterFields, toggled, type FilterChoices } from "./filter-fields";
import { FilterSheet } from "./filter-sheet";
import { PhotoGrid } from "./photo-grid";
import { leftOut } from "./left-out";
import { useCategoryProducts } from "./use-category-products";

type Props = React.ComponentProps<FacadeComponents["CollectionPageClient"]>;

const someOf = (n: number, of: number) => (n > 0 && n < of ? n : null);

/** A category, or the whole shop when it has no slug. */
type ListProps = Omit<Props, "category"> & {
  category: {
    slug: string | null;
    name: string;
    description?: string | null;
    metaDescription?: string | null;
    afterContentHtml?: string | null;
  };
  firstSize?: number;
};

/** A category's page. */
export function CategoryPage(props: Props) {
  return <ProductList {...props} />;
}

/** Everything the shop sells, with its main categories to go into. */
export function ShopPage({
  initialProducts,
  pageSize,
  categories,
}: ShopPageProps) {
  return (
    <ProductList
      category={{ slug: null, name: "All products" }}
      products={initialProducts}
      firstSize={pageSize}
      categories={categories}
    />
  );
}

/**
 * A category: its name as large as on the home page, the categories inside
 * it, and its products with a large photo now and then. What is picked
 * lives in the address, so a narrowed list can be shared and gone back to.
 */
function ProductList({
  category,
  products: first,
  firstSize,
  collectionsConfig,
  categories = [],
}: ListProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { canSee } = useCanSeePrice();
  const format = useDisplayPriceDisplay();
  const top = useRef<HTMLDivElement | null>(null);
  const [band, setBand] = useState(false);
  const [sheet, setSheet] = useState(false);
  const before = useRef("");

  // Whether the address asks for anything, before the products say what
  // there is to ask for.
  const asked = params.size > 0;
  const { products, hasMore, loading, failed, loadMore } = useCategoryProducts(
    category.slug,
    first,
    asked || band || sheet,
    firstSize,
  );

  const choices = useMemo<FilterChoices>(
    () => ({
      options: optionFilters(products),
      price: canSee ? priceBounds(products) : null,
      inStock: someOf(
        products.filter((p) => isProductInStock(p)).length,
        products.length,
      ),
      onSale: canSee
        ? someOf(products.filter((p) => p.on_sale).length, products.length)
        : null,
    }),
    [products, canSee],
  );

  const picked = useMemo(
    () => readPicked(new URLSearchParams(params), choices.options),
    [params, choices.options],
  );
  const narrowed = isNarrowed(picked);
  const shown = useMemo(
    () =>
      sortProducts(
        narrowed ? products.filter((p) => passes(p, picked)) : products,
        picked.sort,
      ),
    [products, picked, narrowed],
  );

  const slug = category.slug ?? ALL_PRODUCTS.slug;
  const family = category.slug
    ? categoryFamily(categories, category.slug)
    : shopFamily(categories);
  const known = categories.find((c) => c.slug === category.slug);
  const total = hasMore
    ? Math.max(known?.productCount ?? 0, products.length)
    : products.length;
  // The whole shop is only counted once all of it has arrived.
  const counted = !hasMore || !!category.slug;

  /** Back to the start of the list, when it has scrolled out of view. */
  const toTop = () => {
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0)
      el.scrollIntoView({ block: "start" });
  };

  const change = (next: Picked) => {
    const query = writePicked(
      new URLSearchParams(params),
      choices.options,
      next,
    );
    window.history.replaceState(
      null,
      "",
      query ? `${pathname}?${query}` : pathname,
    );
  };
  const changeAndShow = (next: Picked) => {
    change(next);
    toTop();
  };
  const clear = () =>
    changeAndShow({
      options: {},
      min: null,
      max: null,
      inStock: false,
      onSale: false,
      sort: picked.sort,
    });

  const money = (n: number) => wholeAmounts(format(String(n)) ?? String(n));
  const chips: { key: string; label: string; without: Picked }[] = [
    ...Object.entries(picked.options).flatMap(([key, values]) => {
      const option = choices.options.find((o) => o.key === key);
      return values.map((value) => {
        const name =
          option?.values.find((v) => v.value === value)?.label ?? value;
        return {
          key: `${key}:${value}`,
          label: option?.colour ? name : `${option?.label ?? ""} ${name}`,
          without: {
            ...picked,
            options: { ...picked.options, [key]: toggled(values, value) },
          },
        };
      });
    }),
    ...(picked.min != null || picked.max != null
      ? [
          {
            key: "price",
            label:
              picked.min == null
                ? `Up to ${money(picked.max!)}`
                : picked.max == null
                  ? `From ${money(picked.min)}`
                  : `${money(picked.min)} to ${money(picked.max)}`,
            without: { ...picked, min: null, max: null },
          },
        ]
      : []),
    ...(picked.inStock
      ? [
          {
            key: "stock",
            label: "In stock",
            without: { ...picked, inStock: false },
          },
        ]
      : []),
    ...(picked.onSale
      ? [
          {
            key: "sale",
            label: "On sale",
            without: { ...picked, onSale: false },
          },
        ]
      : []),
  ];

  const canFilter =
    choices.options.length > 0 ||
    !!choices.price ||
    choices.inStock != null ||
    choices.onSale != null;
  const left = total - shown.length;
  const showAll = (
    <button type="button" onClick={clear} className={outlineButton}>
      Show all {total}
    </button>
  );

  return (
    <div className="bg-background pb-14 text-[16px] text-foreground lg:pb-24 lg:text-[17px]">
      <CategoryHead
        name={category.name}
        count={counted ? total : 0}
        description={category.description || category.metaDescription}
      />

      {family ? <CategoryLinks family={family} slug={slug} phone /> : null}

      {/* The bar's top line stays behind when the bar moves up under the
          header, which has a line of its own. */}
      <div
        ref={top}
        className="scroll-mt-[var(--adire-header,0px)] border-t border-border lg:mx-auto lg:max-w-[100rem] lg:border-0 lg:px-12"
      >
        <div className="border-border lg:border-t" />
      </div>
      <CategoryBar
        links={family ? <CategoryLinks family={family} slug={slug} /> : null}
        filter={
          canFilter || narrowed
            ? {
                count: chips.length,
                bandOpen: band,
                onBand: () => {
                  setBand(!band);
                  if (!band) toTop();
                },
                onSheet: () => {
                  before.current = params.toString();
                  setSheet(true);
                },
              }
            : null
        }
        sort={
          products.length > 1 || picked.sort !== "featured"
            ? {
                value: picked.sort,
                byPrice: canSee,
                onChange: (sort) => changeAndShow({ ...picked, sort }),
              }
            : null
        }
      />

      <div className={container}>
        {band ? (
          <section
            id="category-filters"
            aria-label="Filter the products"
            className="hidden flex-wrap gap-x-10 gap-y-8 border-b border-border pt-7 pb-8 lg:flex"
          >
            <FilterFields choices={choices} picked={picked} onChange={change} />
          </section>
        ) : null}

        {narrowed ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 pt-5 lg:pt-6">
            <p aria-live="polite" className="mr-3 font-medium">
              {shown.length} of {total} {total === 1 ? "product" : "products"}
            </p>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                aria-label={`${chip.label}, remove`}
                onClick={() => changeAndShow(chip.without)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[var(--radius)] border border-foreground px-3.5 text-[16px] hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground max-lg:min-h-11"
              >
                {chip.label}
                <svg
                  aria-hidden
                  viewBox="0 0 10 10"
                  className="size-2.5 stroke-current"
                  strokeWidth="1.4"
                >
                  <path d="M1 1l8 8M9 1L1 9" />
                </svg>
              </button>
            ))}
            <button
              type="button"
              onClick={clear}
              className={`${textLink} ml-1 min-h-10 cursor-pointer max-lg:min-h-11`}
            >
              Clear all
            </button>
          </div>
        ) : null}

        <h2 className="sr-only">Products</h2>
        {shown.length ? (
          <PhotoGrid
            products={shown}
            // A narrowed or sorted list is for comparing, so it comes even.
            large={
              collectionsConfig?.ui?.largePhotos !== false &&
              !narrowed &&
              picked.sort === "featured"
            }
            others={
              narrowed || hasMore || !category.slug
                ? []
                : otherCategories(categories, category.slug)
            }
            rest={
              narrowed && !hasMore && left > 0 ? (
                <div className="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-4 [&>button]:self-end">
                  <p className="text-[20px] leading-[1.3] lg:text-[24px]">
                    {leftOut(left, picked, choices.options)}
                  </p>
                  {showAll}
                </div>
              ) : undefined
            }
            hasMore={hasMore}
            loading={loading}
            failed={failed}
            onMore={loadMore}
          />
        ) : (
          <div className="py-14 lg:py-20">
            <p className="mb-6 font-heading text-[24px] leading-[1.25] lg:text-[32px]">
              {narrowed
                ? hasMore
                  ? "Looking through the rest…"
                  : "Nothing here has all of that."
                : "Nothing here yet."}
            </p>
            {narrowed && !hasMore ? showAll : null}
          </div>
        )}

        <CategoryWords
          html={category.afterContentHtml}
          ui={collectionsConfig?.ui}
        />
      </div>

      <FilterSheet
        open={sheet}
        onOpenChange={(open) => {
          setSheet(open);
          if (!open && before.current !== params.toString()) toTop();
        }}
        count={shown.length}
        onClear={narrowed ? clear : undefined}
      >
        <FilterFields
          stacked
          choices={choices}
          picked={picked}
          onChange={change}
        />
      </FilterSheet>
    </div>
  );
}
