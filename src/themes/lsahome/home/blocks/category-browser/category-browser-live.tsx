import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { CategoryBrowserSection } from "./category-browser";

const FALLBACK_IMAGE = PRODUCT_IMAGE_PLACEHOLDER;

/**
 * Server wrapper for the real "Shop by Category" section — fetches actual
 * storefront categories (or the ones `liveCategorySlugs` pins) and renders
 * them via CategoryBrowserSection,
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

  // A pinned list picks exact collections, in its order, at any level.
  // Otherwise only show real hubs — top-level categories that have
  // children. Mirrors modave's product-category-grid.client.tsx isHub logic.
  const pinnedSlugs = config.liveCategorySlugs ?? [];
  const tileCategories = pinnedSlugs.length
    ? pinnedSlugs.flatMap(
        (slug) => categories?.find((c) => c.slug === slug) ?? [],
      )
    : categories
        ?.filter((c) => !c.parentId && c.hasChildren)
        .slice(0, displayLimit);

  if (!tileCategories?.length) {
    return <CategoryBrowserSection config={config} />;
  }

  const items = tileCategories.map((c) => ({
    id: c.id,
    name: c.name,
    href: c.hasChildren
      ? `/collections/hubs/${c.slug}`
      : `/collections/${c.slug}`,
    image: {
      src: c.imageUrl || FALLBACK_IMAGE,
      alt: c.imageAltText ?? c.name,
    },
  }));

  return <CategoryBrowserSection config={{ ...config, items }} />;
}
