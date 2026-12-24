"use client";

import { useCallback, useMemo, type RefObject } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCategoryProducts } from "@/features/Collections/hooks/use-category-products";
import type { Product } from "@/features/Products/types/products";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { sizeKey, useBedSize } from "../../home/bed/bed-size";
import { FAMILIES } from "./colours";
import {
  offerOf,
  photoFor,
  toItem,
  type Item,
  type Offer,
  type Shade,
} from "./offer";

export const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Lowest price" },
  { key: "price-desc", label: "Highest price" },
  { key: "name", label: "A to Z" },
];

/** What is picked, as the address keeps it. */
type Param = "colour" | "size" | "price" | "stock" | "sort" | "show";

export type Row = {
  item: Item;
  /** The colour it is shown in, when a family of them is picked. */
  shade: Shade | null;
  offer: Offer;
  /** The size it is priced in, as sizeKey() writes it. */
  size: string | null;
};

/** Seven rows of four, or fourteen of two. */
const MORE = 28;
const LARGE_AT = [0, 15];

const WORDS = ["small", "medium", "large"];

/** "Small" before "Large", and 500ML before 1500ML. */
const bySize = (a: string, b: string) =>
  WORDS.indexOf(a.toLowerCase()) - WORDS.indexOf(b.toLowerCase()) ||
  a.localeCompare(b, "en", { numeric: true });

/** "Up to" amounts that split the category into rough quarters. */
function priceSteps(prices: number[]): number[] {
  const sorted = prices.filter((n) => n > 0).sort((a, b) => a - b);
  if (new Set(sorted).size < 3) return [];
  const round = (n: number) => {
    const unit = 10 ** Math.floor(Math.log10(n));
    const step = (unit / 10) * (n / unit >= 5 ? 5 : 1);
    return Math.ceil(n / step) * step;
  };
  const steps = [0.25, 0.5, 0.75].map((q) =>
    round(sorted[Math.floor(q * (sorted.length - 1))]),
  );
  return [...new Set(steps)].filter((n) => n < sorted[sorted.length - 1]);
}

/** Last: what isn't made in the size, then what is sold out, then what has
 *  no photo. The rest keep the merchant's order. */
const rank = ({ item, shade, offer }: Row) =>
  offer.notMade ? 3 : offer.soldOut ? 2 : photoFor(item, shade) ? 0 : 1;

/**
 * What a category shows: what it can be narrowed by, what is picked, and
 * what that leaves. The picks live in the address, so going back from a
 * product finds the page as it was.
 */
export function useCategoryList({
  slug,
  first,
  count,
  largePhotos,
  top,
}: {
  slug: string;
  first: Product[];
  /** How many the category holds, when the shop says. */
  count?: number;
  largePhotos: boolean;
  /** Where the products start, to go back to when they change. */
  top: RefObject<HTMLElement | null>;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { canSee } = useCanSeePrice();
  const bedSize = useBedSize();

  const family = FAMILIES.find((f) => f.key === params.get("colour")) ?? null;
  const size = params.get("size");
  const max = canSee ? Number(params.get("price")) || null : null;
  const inStock = params.get("stock") === "1";
  const sort = SORTS.find((s) => s.key === params.get("sort")) ?? SORTS[0];
  const narrowed = !!(family || size || max || inStock);
  const plain = !narrowed && sort === SORTS[0];
  const asked = Number(params.get("show")) || 0;

  const { products, hasMore, loading, failed, loadMore } = useCategoryProducts(
    slug,
    first,
    // Half of them can't be narrowed or sorted without hiding the rest.
    !plain || asked > first.length,
  );
  const items = useMemo(() => products.map(toItem), [products]);

  // Settled by the first products, so that a control the page opens with
  // is still there once the rest have loaded, and none turns up late.
  const { coloured, bedSized } = useMemo(() => {
    const start = first.map(toItem);
    const named = start.filter((i) => i.shades.some((s) => s.families[0]));
    const beds = start.filter((i) => i.sizes.length).length;
    return {
      coloured: named.length >= 4 && named.length * 4 >= start.length,
      bedSized:
        beds > 0 &&
        (beds === start.length || (beds >= 3 && beds * 2 >= start.length)),
    };
  }, [first]);

  const { families, sizes, someOut } = useMemo(() => {
    const seen = new Set(
      items.flatMap((i) => i.shades.flatMap((s) => s.families)),
    );
    const found = coloured ? FAMILIES.filter((f) => seen.has(f.key)) : [];

    // Sizes that several products share. One of a kind is no filter.
    const times = new Map<string, number>();
    for (const { bed } of bedSized ? [] : items)
      for (const value of new Set(bed.variants.map((v) => v.size)))
        if (value && bed.sizeOption?.toLowerCase().includes("size"))
          times.set(value, (times.get(value) ?? 0) + 1);
    const shared = [...times].flatMap(([value, n]) => (n > 1 ? [value] : []));

    const out = items.filter((i) => offerOf(i, null, null).soldOut).length;
    return {
      families: found.length > 1 ? found : [],
      sizes:
        shared.length > 1 && shared.length <= 14 ? shared.sort(bySize) : [],
      someOut: out > 0 && out < items.length,
    };
  }, [items, coloured, bedSized]);

  const { rows, steps } = useMemo(() => {
    const priced = items.flatMap((item): Row[] => {
      const key = size
        ? sizeKey(size)
        : bedSized && item.sizes.length
          ? sizeKey(bedSize.name)
          : null;
      if (size && !item.bed.variants.some((v) => sizeKey(v.size) === key))
        return [];
      const row = (shade: Shade | null) => ({
        item,
        shade,
        offer: offerOf(item, shade, key),
        size: key,
      });
      if (!family) return [row(null)];
      const [best] = item.shades
        .filter((s) => s.families.includes(family.key))
        .map(row)
        .sort((a, b) => rank(a) - rank(b));
      return best ? [best] : [];
    });
    const steps = canSee
      ? priceSteps(
          priced.filter((r) => !r.offer.notMade).map((r) => r.offer.low),
        )
      : [];

    const left = priced.filter(
      ({ offer }) =>
        (!inStock || (!offer.notMade && !offer.soldOut)) &&
        (!max || (offer.low > 0 && offer.low <= max)),
    );
    left.sort((a, b) => {
      const made = Number(a.offer.notMade) - Number(b.offer.notMade);
      if (made) return made;
      if (sort.key === "name")
        return a.item.product.name.localeCompare(b.item.product.name);
      if (sort.key === "featured") return rank(a) - rank(b);
      const gap = a.offer.low - b.offer.low;
      return sort.key === "price-asc" ? gap : -gap;
    });
    return { rows: left, steps };
  }, [items, size, bedSized, bedSize, family, inStock, max, sort, canSee]);

  const large = new Set(
    LARGE_AT.filter(
      (at) =>
        largePhotos &&
        plain &&
        rows.length >= at + (at ? 3 : 5) &&
        rank(rows[at]) === 0,
    ),
  );
  // A large photo takes four places, so these fill their last row.
  const firstLot = [24, 21, 22][large.size];
  const limit = Math.max(firstLot, asked);
  const showing = rows.length - limit <= 2 ? rows.length : limit;
  const total = hasMore
    ? Math.max(count ?? 0, products.length)
    : products.length;
  const left = (plain ? total : rows.length) - showing;

  const write = useCallback(
    (next: Partial<Record<Param, string | null>>) => {
      const query = new URLSearchParams(params);
      for (const [key, value] of Object.entries(next)) {
        if (value) query.set(key, value);
        else query.delete(key);
      }
      const text = query.toString();
      window.history.replaceState(
        null,
        "",
        text ? `${pathname}?${text}` : pathname,
      );
    },
    [params, pathname],
  );

  /** Narrows or sorts, and goes back to the first of what that leaves. */
  const pick = (
    next: Partial<Record<Exclude<Param, "show">, string | null>>,
  ) => {
    write({ ...next, show: null });
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0)
      el.scrollIntoView({ block: "start" });
  };

  return {
    rows: rows.slice(0, showing),
    large,
    found: rows.length,
    total,
    /** How many more there are, and how many of them the button brings. */
    left,
    next: Math.min(left, MORE),
    more: () => write({ show: String(showing + MORE) }),
    waiting: hasMore && loading,
    failed,
    retry: loadMore,
    families,
    family,
    sizes,
    size,
    steps:
      max && !steps.includes(max)
        ? [...steps, max].sort((a, b) => a - b)
        : steps,
    max,
    someOut: someOut || inStock,
    inStock,
    sort,
    narrowed,
    bedSized,
    bedSize,
    pick,
    clear: () => pick({ colour: null, size: null, price: null, stock: null }),
  };
}

export type CategoryList = ReturnType<typeof useCategoryList>;
