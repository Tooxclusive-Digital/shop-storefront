import { CollectionPageSkeleton } from "./collection-page.skeleton";
import { CollectionsHubSkeleton } from "./collections-hub.skeleton";
import { ProductPageSkeleton } from "./product-page.skeleton";
import { ShopPageSkeleton } from "./shop-page.skeleton";
import { ProductPageSkeleton as AdireProductPageSkeleton } from "@/themes/adire/product-page/product-page-skeleton";
import { CategorySkeleton as AdireCategorySkeleton } from "@/themes/adire/category/category-skeleton";
import { ProductPageSkeleton as BalogunProductPageSkeleton } from "@/themes/balogun/product-page/product-page-skeleton";
import { CategorySkeleton as BalogunCategorySkeleton } from "@/themes/balogun/category/category-skeleton";
import { CategorySkeleton as LsaHomeCategorySkeleton } from "@/themes/lsahome/collections/category/category-skeleton";
import { CollectionPageSkeleton as LsaHomeCollectionPageSkeleton } from "@/themes/lsahome/collections/collection-page.skeleton";
import { ShopSkeleton as LsaHomeShopSkeleton } from "@/themes/lsahome/shop/shop-skeleton";

/**
 * The collection page's loading state for a theme. Shared by the route's
 * loading.tsx and the page's own Suspense fallback, so the shopper sees
 * one skeleton rather than a logo screen and then a skeleton.
 */
export function collectionPageSkeletonFor(themeKey: string | null | undefined) {
  if (themeKey === "adire") return <AdireCategorySkeleton />;
  if (themeKey === "balogun") return <BalogunCategorySkeleton />;
  return themeKey === "lsahome" ? (
    <LsaHomeCategorySkeleton />
  ) : (
    <CollectionPageSkeleton showSidebar={false} />
  );
}

/** The hub's loading state: lsahome's hub has its sidebar-and-grid frame. */
export function collectionsHubSkeletonFor(themeKey: string | null | undefined) {
  if (themeKey === "adire") return <AdireCategorySkeleton />;
  if (themeKey === "balogun") return <BalogunCategorySkeleton />;
  return themeKey === "lsahome" ? (
    <LsaHomeCollectionPageSkeleton />
  ) : (
    <CollectionsHubSkeleton />
  );
}

export function shopPageSkeletonFor(themeKey: string | null | undefined) {
  if (themeKey === "adire") return <AdireCategorySkeleton />;
  if (themeKey === "balogun") return <BalogunCategorySkeleton />;
  if (themeKey === "lsahome") return <LsaHomeShopSkeleton />;
  return <ShopPageSkeleton />;
}

export function productPageSkeletonFor(themeKey: string | null | undefined) {
  if (themeKey === "adire") return <AdireProductPageSkeleton />;
  if (themeKey === "balogun") return <BalogunProductPageSkeleton />;
  return <ProductPageSkeleton />;
}
