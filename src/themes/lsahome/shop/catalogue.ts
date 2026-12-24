import type { Product } from "@/features/Products/types/products";
import { rank, type Row } from "../collections/category/rows";

/** The whole shop in one list, where a category's slug would be. */
export const ALL = "all";

/** What the address can carry, as useShop() reads it. */
export const PICKS = ["in", "colour", "color", "price", "stock", "sort"];

/** A category on the board. */
export type Place = { slug: string; name: string; href: string };

export type Photo = {
  src: string;
  /** What to keep in view where the photo is cut. */
  focus?: string;
};

/** A category at the top of the shop, and what is under it. */
export type Department = Place & {
  /** Holds other categories, so all of it is "all of Sleep". */
  hub: boolean;
  places: Place[];
  photo: Photo | null;
  /** Its first products, by id. Empty when it has no section. */
  first: string[];
};

export type ShopData = {
  /** Every product, or only the ones the page opens with. */
  products: Product[];
  whole: boolean;
  total: number;
  departments: Department[];
  /** Every category's name, by slug. */
  names: Record<string, string>;
  /** A category's slug and those above it, by its id. */
  above: Record<string, string[]>;
  /** How many products each category holds, by slug. */
  counts: Record<string, number>;
  /** The colour families the shop has something in. */
  families: string[];
  /** Amounts to shop up to, and past the last of them. */
  prices: number[];
};

/** Every category a product is in, the ones above it included. */
export const slugsOf = (product: Product, above: ShopData["above"]) =>
  new Set((product.categories ?? []).flatMap((c) => above[String(c.id)] ?? []));

/**
 * The merchant's order, but one of each kind in turn, so that a department
 * doesn't open on a row of baskets. What is sold out or has no photo comes
 * after the rest.
 */
export function mixed(rows: Row[], above: ShopData["above"]): Row[] {
  const turns = new Map<string, number>();
  return rows
    .map((row, i) => {
      const [kind] = slugsOf(row.item.product, above);
      const key = `${rank(row)} ${kind}`;
      const turn = turns.get(key) ?? 0;
      turns.set(key, turn + 1);
      return { row, at: [rank(row), turn, i] };
    })
    .sort((a, b) => {
      const n = a.at.findIndex((x, k) => x !== b.at[k]);
      return n < 0 ? 0 : a.at[n] - b.at[n];
    })
    .map(({ row }) => row);
}

/** One department in three shows its photo across the page, over two rows
 *  of products. The others stand it beside four. */
export const isWide = (at: number, count: number) => at % 3 === 2 && count >= 8;
