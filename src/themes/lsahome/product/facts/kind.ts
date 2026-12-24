import { productCategoryTrail } from "@/shared/utils/category-trail";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";

/** What sort of thing a product is, "Baskets", and where the rest are. */
export type ProductKind = { id: string; name: string; href: string };

type KindCategory = {
  id: string | number;
  name: string;
  slug?: string;
  parentId?: string | null;
  isHub?: boolean;
};

/** Each category's place among the others, for lists that leave it out. */
export type CategoryPlaces = Record<
  string,
  { parentId: string | null; slug: string; isHub: boolean }
>;

/**
 * A product's kind is its most specific category, so baskets are compared
 * with baskets and not with everything else in Storage. A product page
 * knows where each category sits; a card doesn't, and needs `places`.
 * Null for a product in no category: there is nothing like it to compare.
 */
export function kindOf(
  product: { categories?: KindCategory[] | null },
  places?: CategoryPlaces,
): ProductKind | null {
  const trail = productCategoryTrail(
    (product.categories ?? []).map((c) => {
      const place = places?.[String(c.id)];
      return {
        id: String(c.id),
        name: c.name,
        parentId: c.parentId ?? place?.parentId ?? null,
        slug: c.slug ?? place?.slug ?? "",
        isHub: c.isHub ?? place?.isHub ?? false,
      };
    }),
  );
  const own = trail[trail.length - 1];
  return own
    ? {
        id: own.id,
        name: own.name,
        href: own.slug ? getCategoryHref(own) : "/shop",
      }
    : null;
}

/** "basket" from "Baskets", for a sentence about one of them. */
export function oneOf(kind: { name: string }): string {
  const name = kind.name.trim().toLowerCase();
  if (/(ss|us)$/.test(name)) return name;
  if (/(x|ch|sh)es$/.test(name)) return name.slice(0, -2);
  if (/ies$/.test(name)) return `${name.slice(0, -3)}y`;
  return name.replace(/s$/, "");
}

/** "baskets", whichever way the category is written. */
export function manyOf(kind: { name: string }): string {
  const one = oneOf(kind);
  // "bedding", "storage": no plural of their own.
  if (/(ing|age|decor|linen)$/.test(one)) return one;
  if (/(s|x|ch|sh)$/.test(one)) return `${one}es`;
  if (/[^aeiou]y$/.test(one)) return `${one.slice(0, -1)}ies`;
  return `${one}s`;
}

/** "Dinna" from "Dinna Basket", where the kind is said already. */
export function shortName(name: string, kind: { name: string }): string {
  const kindWord = oneOf(kind).replace(/[^a-z0-9 ]/g, ".");
  const short = name
    .replace(new RegExp(`\\s+${kindWord}s?(\\s+(collection|set))?$`, "i"), "")
    .trim();
  return short || name;
}
