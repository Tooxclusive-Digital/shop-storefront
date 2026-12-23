import type { NavItem } from "@/config/types/header-types";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { categoryHref, mainCategories } from "../../../adire/lib/categories";
import { isSaleName } from "../../../adire/lib/names";
import { categoryOfPath } from "../../lib/pages";

/** What the header needs to know about a category. */
export type MenuCategory = Pick<
  StorefrontCategory,
  "id" | "name" | "slug" | "imageUrl" | "productCount" | "parentId"
>;

export type MenuItem = NavItem & { category?: MenuCategory };

/** How many categories a menu without any starts with. */
const STARTERS = 9;

/** The sale stands at the end of the line, apart from the categories. */
export const saleLast = <T extends { name: string }>(categories: T[]) => [
  ...categories.filter((c) => !isSaleName(c.name)),
  ...categories.filter((c) => isSaleName(c.name)),
];

/**
 * The menu's links with their categories' photos. Balogun's menu is the
 * shop's categories, so one that names none of them starts with the main
 * ones, in the merchant's order.
 */
export function menuItems(
  items: NavItem[],
  categories: MenuCategory[],
): MenuItem[] {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const own = items.map((item) => ({
    ...item,
    category: bySlug.get(categoryOfPath(item.href) ?? ""),
  }));
  if (own.some((i) => i.category)) return own;

  const main = saleLast(
    mainCategories(categories as StorefrontCategory[]).filter(
      (c) => c.productCount !== 0,
    ),
  );
  // The sale keeps its place however many categories there are.
  const starters = main
    .filter((c, i) => i < STARTERS - 1 || i === main.length - 1)
    .map((c) => ({ label: c.name, href: categoryHref(c), category: c }));
  return [...starters, ...own];
}
