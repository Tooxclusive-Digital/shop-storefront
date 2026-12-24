// Pure constants, safe for server and client files alike (see theme-keys.ts).

/**
 * Themes with a category page of their own, which covers every category:
 * its products come in the order the merchant gave them, the shop's other
 * categories come with it, and one that holds others shows all of theirs
 * instead of a separate hub.
 */
const OWN_CATEGORY_PAGE = new Set(["adire", "balogun"]);

export const hasOwnCategoryPage = (themeKey?: string | null) =>
  !!themeKey && OWN_CATEGORY_PAGE.has(themeKey);

/**
 * Themes that ask for a category's products in the merchant's order, with
 * the shop's other categories beside them. The bed theme keeps the hubs.
 */
export const hasOrderedCategoryPage = (themeKey?: string | null) =>
  hasOwnCategoryPage(themeKey) || themeKey === "lsahome";

/** How many products a category page starts with. */
export const CATEGORY_PAGE_SIZE = 50;
