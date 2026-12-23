import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { shopPageSkeletonFor } from "@/features/skeletons/collection-skeleton-for";

export default async function ShopLoading() {
  const config = await getStorefrontConfig();
  return shopPageSkeletonFor(config.meta?.themeKey);
}
