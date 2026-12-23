import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";

/** A category's page. One that holds others lists their products too. */
export const categoryHref = (c: Pick<StorefrontCategory, "slug">) =>
  `/collections/${c.slug}`;

const hasProducts = (c: StorefrontCategory) => c.productCount !== 0;

/** The shop's main categories, without the ones inside another. */
export const mainCategories = (
  categories: StorefrontCategory[],
  count?: number,
) => categories.filter((c) => !c.parentId).slice(0, count);

/**
 * The categories inside this one, or beside it when it is itself inside
 * another, with the one that holds them all.
 */
export function categoryFamily(categories: StorefrontCategory[], slug: string) {
  const current = categories.find((c) => c.slug === slug);
  if (!current) return null;
  const inside = (id: string) =>
    categories.filter((c) => c.parentId === id && hasProducts(c));

  const own = inside(current.id);
  if (own.length) return { parent: current, children: own };
  const parent = categories.find((c) => c.id === current.parentId);
  const beside = parent ? inside(parent.id) : [];
  return parent && beside.length ? { parent, children: beside } : null;
}

/** The shop's next few main categories after this one, going round. */
export function otherCategories(
  categories: StorefrontCategory[],
  slug: string,
  count = 3,
) {
  const main = mainCategories(categories);
  const current = categories.find((c) => c.slug === slug);
  const at = main.findIndex(
    (c) => c.slug === slug || c.id === current?.parentId,
  );
  return [...main.slice(at + 1), ...main.slice(0, Math.max(at, 0))]
    .filter(hasProducts)
    .slice(0, count);
}
