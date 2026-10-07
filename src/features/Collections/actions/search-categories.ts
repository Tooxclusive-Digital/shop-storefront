"use server";

import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { listStorefrontCategories } from "./get-collections";

export type SearchCategory = { name: string; href: string };

/**
 * The store's own top-level categories, for the search box's empty state:
 * its real vocabulary ("Face", "Hair"), where a fixed list of "popular"
 * terms was another store's. A parent with children opens its hub.
 */
export async function listSearchCategoriesAction(
  limit = 6,
): Promise<SearchCategory[]> {
  const all = await listStorefrontCategories();
  return all
    .filter((c) => !c.parentId)
    .slice(0, limit)
    .map((c) => ({
      name: c.name,
      href: getCategoryHref({
        slug: c.slug,
        parentId: null,
        isHub: c.hasChildren,
      }),
    }));
}
