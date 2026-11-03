import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import {
  listStorefrontCategories,
  type StorefrontCategory,
} from "@/features/Collections/actions/get-collections";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { CategoryBrowserSection } from "./category-browser";

const FALLBACK_IMAGE = PRODUCT_IMAGE_PLACEHOLDER;

/**
 * Server wrapper for the real "Shop by Category" section — fetches actual
 * storefront categories and renders them via CategoryBrowserSection,
 * falling back to the config's static `items` if none come back. Only
 * used when `config.useLiveCategories` is set (the homepage's real
 * category section) — "Shop by Room" and other fixed tile sets skip this
 * and render CategoryBrowserSection directly with their static items.
 */
export async function CategoryBrowserSectionLive({
  config,
}: {
  config: CategoryBrowserSectionV1;
}) {
  const displayLimit = config.liveCategoriesLimit ?? 6;

  // Fetch unlimited, then filter+slice client-side — limiting at the
  // fetch level would risk truncating away real hubs if the store also
  // has childless categories mixed into the first N results.
  const categories = await listStorefrontCategories();

  // The merchant's own picks, in their order, when set. Otherwise only
  // real hubs — top-level categories that have children. Mirrors
  // modave's product-category-grid.client.tsx isHub logic.
  const isHub = (c: StorefrontCategory) => !c.parentId && c.hasChildren;
  const picked = config.liveCategorySlugs?.length
    ? config.liveCategorySlugs
        .map((slug) => categories?.find((c) => c.slug === slug))
        .filter((c): c is StorefrontCategory => Boolean(c))
    : categories?.filter(isHub).slice(0, displayLimit);

  if (!picked?.length) {
    return <CategoryBrowserSection config={config} />;
  }

  const items = picked.map((c) => ({
    id: c.id,
    name: c.name,
    // A hub has its own landing page; any other category is a plain
    // collection.
    href: isHub(c) ? `/collections/hubs/${c.slug}` : `/collections/${c.slug}`,
    image: {
      src: c.imageUrl || FALLBACK_IMAGE,
      alt: c.imageAltText ?? c.name,
    },
  }));

  return <CategoryBrowserSection config={{ ...config, items }} />;
}
