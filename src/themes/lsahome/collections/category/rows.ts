import {
  offerOf,
  photoFor,
  type Item,
  type Offer,
  type Shade,
} from "../../product/ProductCard/offer";

export const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Lowest price" },
  { key: "price-desc", label: "Highest price" },
  { key: "name", label: "A to Z" },
];

export type Row = {
  item: Item;
  /** The colour it is shown in, when a family of them is picked. */
  shade: Shade | null;
  offer: Offer;
  /** The size it is priced in, as sizeKey() writes it. */
  size: string | null;
};

/** Last: what isn't made in the size, then what is sold out, then what has
 *  no photo. The rest keep the merchant's order. */
export const rank = ({ item, shade, offer }: Row) =>
  offer.notMade ? 3 : offer.soldOut ? 2 : photoFor(item, shade) ? 0 : 1;

/** A product in the best of its colours from a family, or as it comes when
 *  no family is picked. Null when it has none of them. */
export function rowOf(
  item: Item,
  family: string | null,
  size: string | null,
): Row | null {
  const row = (shade: Shade | null): Row => ({
    item,
    shade,
    offer: offerOf(item, shade, size),
    size,
  });
  if (!family) return row(null);
  const [best] = item.shades
    .filter((s) => s.families.includes(family))
    .map(row)
    .sort((a, b) => rank(a) - rank(b));
  return best ?? null;
}

/** What is made in the size first, then by the key of one of SORTS. */
export const inOrder = (sort: string) => (a: Row, b: Row) => {
  const made = Number(a.offer.notMade) - Number(b.offer.notMade);
  if (made) return made;
  if (sort === "name")
    return a.item.product.name.localeCompare(b.item.product.name);
  if (sort === "featured") return rank(a) - rank(b);
  const gap = a.offer.low - b.offer.low;
  return sort === "price-asc" ? gap : -gap;
};
