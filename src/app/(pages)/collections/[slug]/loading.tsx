import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { collectionPageSkeletonFor } from "@/features/skeletons/collection-skeleton-for";

export default async function Loading() {
  const config = await getStorefrontConfig();
  return collectionPageSkeletonFor(config.meta?.themeKey);
}
