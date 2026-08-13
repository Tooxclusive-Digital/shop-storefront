import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { CategoryBrowserSection } from "./category-browser";

const FALLBACK_IMAGE =
  "https://centa-hr.s3.amazonaws.com/019bbc22-ee74-7bfa-a6af-0a801a3d2e24/no-image.jpeg";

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

  // Only show real hubs — top-level categories that have children.
  // Mirrors modave's product-category-grid.client.tsx isHub logic.
  const hubCategories = categories
    ?.filter((c) => !c.parentId && c.hasChildren)
    .slice(0, displayLimit);

  if (!hubCategories?.length) {
    return <CategoryBrowserSection config={config} />;
  }

  const items = hubCategories.map((c) => ({
    id: c.id,
    name: c.name,
    href: `/collections/hubs/${c.slug}`,
    image: {
      src: c.imageUrl || FALLBACK_IMAGE,
      alt: c.imageAltText ?? c.name,
    },
  }));

  return <CategoryBrowserSection config={{ ...config, items }} />;
}
