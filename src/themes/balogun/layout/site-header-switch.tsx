import type { StorefrontConfigV1 } from "@/config/types/types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { ShopHeader } from "../parts";

async function HeaderWithCategories({
  config,
}: {
  config: StorefrontConfigV1;
}) {
  // Only what the menus show: this is sent with every page.
  const categories = (await listStorefrontCategories()).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    imageUrl: c.imageUrl ?? null,
    productCount: c.productCount,
    parentId: c.parentId ?? null,
  }));
  return <ShopHeader config={config} categories={categories} />;
}

/**
 * The header with the shop's categories, which are its menu. They come
 * with the page, so the photos are there from the first moment.
 */
export function SiteHeaderSwitch({ config }: { config: StorefrontConfigV1 }) {
  return <HeaderWithCategories config={config} />;
}
