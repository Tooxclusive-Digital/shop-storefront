import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";

/** A category's page: one that holds other categories has its own kind. */
export const categoryHref = (
  c: Pick<StorefrontCategory, "slug" | "parentId" | "hasChildren">,
) =>
  !c.parentId && c.hasChildren
    ? `/collections/hubs/${c.slug}`
    : `/collections/${c.slug}`;
