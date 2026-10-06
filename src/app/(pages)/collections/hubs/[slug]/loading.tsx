import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { collectionsHubSkeletonFor } from "@/features/skeletons/collection-skeleton-for";

export default async function Loading() {
  const config = await getStorefrontConfig();
  return collectionsHubSkeletonFor(config.meta?.themeKey);
}
