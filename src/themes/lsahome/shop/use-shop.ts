"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { itemsOf } from "@/features/Collections/hooks/use-category-products";
import type { Product } from "@/features/Products/types/products";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import {
  inOrder,
  rank,
  rowOf,
  SORTS,
  type Row,
} from "../collections/category/rows";
import { usePicks } from "../collections/category/use-picks";
import { FAMILIES, familiesOf } from "../product/ProductCard/colours";
import { toItem } from "../product/ProductCard/offer";
import {
  ALL,
  mixed,
  slugsOf,
  type Department,
  type ShopData,
} from "./catalogue";

/** The three parts of the sentence a shopper can change. */
export type Word = "place" | "colour" | "price";

/** As the address writes it: "25000" is up to that, "over-250000" past it. */
export type Price = { key: string; amount: number; over: boolean };

export type Section = { department: Department; rows: Row[]; count: number };

/** Seven rows of four, or fourteen of two. */
const MORE = 28;
const LARGE_AT = [0, 15];

const PAGE = 250;

async function everyProduct() {
  const all: Product[] = [];
  for (;;) {
    const { data } = await storefrontAxios.get(
      "/api/catalog/products/storefront",
      {
        params: { limit: PAGE, offset: all.length },
        headers: { ...(await getStoreHostHeader()) },
      },
    );
    const page = itemsOf(data);
    all.push(...page);
    if (page.length < PAGE) return all;
  }
}

const priceOf = (key: string | null): Price | null => {
  const [, over, digits] = /^(over-)?(\d+(?:\.\d+)?)$/.exec(key ?? "") ?? [];
  return digits ? { key: key!, amount: Number(digits), over: !!over } : null;
};

const fits = ({ offer }: Row, price: Price | null, inStock: boolean) =>
  (!inStock || !offer.soldOut) &&
  (!price ||
    (offer.low > 0 &&
      (price.over ? offer.low > price.amount : offer.low <= price.amount)));

/**
 * The shop page's sentence, and what it leaves: "Shop throw blankets in
 * blue up to ₦100,000". It opens with a few products from each department,
 * and the rest are fetched once the page has settled.
 */
export function useShop(data: ShopData, largePhotos: boolean) {
  const { params, write } = usePicks();
  const { canSee } = useCanSeePrice();

  const asked = params.get("in");
  const place = asked === ALL || (asked && data.names[asked]) ? asked : null;
  // "?color=Copper" is how links from before this page write it.
  const colour =
    params.get("colour") ?? familiesOf(params.get("color") ?? "")[0];
  const family = FAMILIES.find((f) => f.key === colour) ?? null;
  const price = canSee ? priceOf(params.get("price")) : null;
  const inStock = params.get("stock") === "1";
  const sort = SORTS.find((s) => s.key === params.get("sort")) ?? SORTS[0];

  const said = !!(place || family || price);
  const sorted = sort !== SORTS[0];
  const narrowed = !!(family || price || inStock);
  const byDepartment = !place && !sorted;

  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 1200);
    return () => clearTimeout(timer);
  }, []);
  const [opened, setOpened] = useState<Word | "none" | null>(null);

  const {
    data: all,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["shop-products", data.total],
    queryFn: everyProduct,
    enabled: !data.whole && (settled || said || inStock || sorted || !!opened),
    staleTime: 5 * 60 * 1000,
  });
  const whole = data.whole || !!all;
  const products = all ?? data.products;

  const known = useMemo(
    () =>
      products.map((p) => {
        const item = toItem(p);
        return {
          item,
          slugs: slugsOf(p, data.above),
          plain: rowOf(item, null, null),
        };
      }),
    [products, data.above],
  );

  // Every product as the colour picked shows it, whatever else is picked.
  const coloured = useMemo(
    () =>
      known.flatMap(({ item, slugs, plain }) => {
        const row = family ? rowOf(item, family.key, null) : plain;
        return row ? [{ row, slugs }] : [];
      }),
    [known, family],
  );

  const steps = useMemo(() => {
    const amounts = data.prices.map(String);
    const last = amounts.at(-1);
    const keys = last ? [...amounts, `over-${last}`] : [];
    return keys.flatMap((key) => priceOf(key) ?? []);
  }, [data.prices]);

  /** How many there would be with one word of the sentence changed. */
  const counts = useMemo(() => {
    if (!whole) return null;
    const isHere = (slugs: Set<string>) =>
      !place || place === ALL || slugs.has(place);

    const places: Record<string, number> = { [ALL]: 0 };
    for (const { row, slugs } of coloured)
      if (fits(row, price, inStock))
        for (const slug of [ALL, ...slugs])
          places[slug] = (places[slug] ?? 0) + 1;

    const here = known.filter(({ slugs }) => isHere(slugs));
    const colours: Record<string, number> = {};
    for (const key of ["", ...data.families])
      colours[key] = here.filter(({ item, plain }) => {
        const row = key ? rowOf(item, key, null) : plain;
        return row && fits(row, price, inStock);
      }).length;

    const prices: Record<string, number> = {};
    for (const step of [null, ...steps])
      prices[step?.key ?? ""] = coloured.filter(
        ({ row, slugs }) => isHere(slugs) && fits(row, step, inStock),
      ).length;
    return { places, colours, prices };
  }, [whole, known, coloured, place, price, inStock, data.families, steps]);

  const { sections, rows } = useMemo(() => {
    if (byDepartment && !narrowed) {
      const byId = new Map(
        coloured.map(({ row }) => [String(row.item.product.id), row]),
      );
      return {
        rows: [],
        sections: data.departments.flatMap((department): Section[] => {
          const first = department.first.flatMap((id) => byId.get(id) ?? []);
          return first.length
            ? [{ department, rows: first, count: data.counts[department.slug] }]
            : [];
        }),
      };
    }
    if (!whole) return { rows: [], sections: [] };
    const left = coloured.filter(({ row }) => fits(row, price, inStock));
    if (byDepartment)
      return {
        rows: left.map(({ row }) => row),
        // The ones with only a few left come after the rest.
        sections: data.departments
          .flatMap((department): Section[] => {
            const own = left.flatMap(({ row, slugs }) =>
              slugs.has(department.slug) ? [row] : [],
            );
            const rows = mixed(own, data.above);
            return rows.length
              ? [{ department, rows, count: rows.length }]
              : [];
          })
          .sort((a, b) => Number(b.count >= 4) - Number(a.count >= 4)),
      };
    const here = left.flatMap(({ row, slugs }) =>
      !place || place === ALL || slugs.has(place) ? [row] : [],
    );
    return {
      sections: [],
      rows: sorted ? here.sort(inOrder(sort.key)) : mixed(here, data.above),
    };
  }, [
    byDepartment,
    narrowed,
    whole,
    coloured,
    price,
    inStock,
    place,
    sorted,
    sort,
    data,
  ]);

  const large = new Set(
    LARGE_AT.filter(
      (at) =>
        largePhotos &&
        place === ALL &&
        !narrowed &&
        !sorted &&
        rows.length >= at + (at ? 3 : 5) &&
        rank(rows[at]) === 0,
    ),
  );
  // A large photo takes four places, so these fill their last row.
  const limit = Math.max(
    [24, 21, 22][large.size],
    Number(params.get("show")) || 0,
  );
  const showing = rows.length - limit <= 2 ? rows.length : limit;

  const pick = (
    next: Partial<
      Record<"in" | "colour" | "price" | "stock" | "sort", string | null>
    >,
    step = false,
  ) => {
    setOpened(null);
    const { colour: to, ...rest } = next;
    write(
      {
        ...rest,
        ...(to === undefined ? {} : { colour: to, color: null }),
        show: null,
      },
      step,
    );
  };

  return {
    place,
    family,
    price,
    steps,
    inStock,
    sort,
    /** Which word's choices are showing. The departments do until the
     *  shopper has said what they are after. */
    open: opened ?? (said ? "none" : "place"),
    toggle: (word: Word, isOpen: boolean) => setOpened(isOpen ? "none" : word),
    counts,
    sections,
    rows: rows.slice(0, showing),
    large,
    byDepartment,
    total: byDepartment && !narrowed ? data.total : rows.length,
    left: rows.length - showing,
    next: Math.min(rows.length - showing, MORE),
    more: () => write({ show: String(showing + MORE) }),
    waiting: !whole && (!byDepartment || narrowed),
    failed: isError && !isFetching,
    retry: refetch,
    picked: said || inStock || sorted,
    pick,
    clear: () =>
      pick({ in: null, colour: null, price: null, stock: null, sort: null }),
  };
}

export type Shop = ReturnType<typeof useShop>;
