import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { productPageSkeletonFor } from "@/features/skeletons/collection-skeleton-for";

export default async function Loading() {
  const config = await getStorefrontConfig();
  return productPageSkeletonFor(config.meta?.themeKey);
}
