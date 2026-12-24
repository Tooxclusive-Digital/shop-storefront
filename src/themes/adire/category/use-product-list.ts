"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { useCategoryProducts } from "@/features/Collections/hooks/use-category-products";
import type { Product } from "@/features/Products/types/products";
import { useDisplayPriceDisplay } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import { ALL_PRODUCTS, categoryFamily, shopFamily } from "../lib/categories";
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
import { wholeAmounts } from "../product/product-price";
import { toggled, type FilterChoices } from "./filter-fields";

const someOf = (n: number, of: number) => (n > 0 && n < of ? n : null);

/**
 * Everything a list of products decides, whatever it looks like: what it
 * can be narrowed by, what is picked, and what that leaves. What is picked
 * lives in the address, so a narrowed list can be shared and gone back to.
 */
export function useProductList({
  slug: categorySlug,
  first,
  firstSize,
  categories = [],
  search,
}: {
  /** The category, or null for the whole shop. */
  slug: string | null;
  first: Product[];
  firstSize?: number;
  categories?: StorefrontCategory[];
  /** Only what matches these words. */
  search?: string;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { canSee } = useCanSeePrice();
  const format = useDisplayPriceDisplay();
  const top = useRef<HTMLDivElement | null>(null);
  const [band, setBand] = useState(false);
  const [sheet, setSheet] = useState(false);
  const before = useRef("");

  // Whether the address asks for anything, before the products say what
  // there is to ask for. A search needs all it finds to be counted.
  const asked = params.size > 0 || search !== undefined;
  const { products, hasMore, loading, failed, loadMore } = useCategoryProducts(
    categorySlug,
    first,
    asked || band || sheet,
    firstSize,
    search,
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

  const slug = categorySlug ?? ALL_PRODUCTS.slug;
  const family = categorySlug
    ? categoryFamily(categories, categorySlug)
    : shopFamily(categories);
  const known = categories.find((c) => c.slug === categorySlug);
  const total = hasMore
    ? Math.max(known?.productCount ?? 0, products.length)
    : products.length;
  // The whole shop is only counted once all of it has arrived.
  const counted = !hasMore || !!categorySlug;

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

  return {
    top,
    toTop,
    band,
    setBand,
    sheet,
    setSheet,
    /** Call as the sheet opens, and again as it closes. */
    openSheet: () => {
      before.current = params.toString();
      setSheet(true);
    },
    onSheet: (open: boolean) => {
      setSheet(open);
      if (!open && before.current !== params.toString()) toTop();
    },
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
    /** How many have arrived, before any filter. */
    found: products.length,
    total,
    counted,
    change,
    changeAndShow,
    clear,
    chips,
    canFilter,
    canSee,
  };
}

export type ProductList = ReturnType<typeof useProductList>;
