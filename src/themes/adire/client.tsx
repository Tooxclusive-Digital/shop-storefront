"use client";

/**
 * All of Adire's browser code, loaded by ../theme-client.tsx on this
 * theme's shops only. Server files must not import from here: they use
 * ./parts.
 */
import * as React from "react";
import {
  ThemeClientProvider,
  type FacadeComponents,
} from "../theme-client-context";
// Adire's own product, category and bundle pages are next. Until then it
// borrows Modave's, which every shop downloads already.
import { CollectionPageClient } from "../modave/collections/collection-page-client";
import { CollectionsHubPageClient } from "../modave/collections/collections-hub-page-client";
import { BundlePageClient } from "../modave/product/ProductDetails/variants/Bundle/bundle-page-client";
import { QuickViewDialog } from "../modave/product/ProductQuickView/quick-view-modal";
import { ProductPageClient } from "../modave/product/product-page-client";
import { SiteFooterSwitch, SiteHeaderSwitch } from "./layout/site-chrome";
import { Look } from "./product/look";
import { ProductBuy } from "./product/product-buy";
import { ProductCard } from "./product/product-card";
import { ProductPrice } from "./product/product-price";
import { ProductRail, ProductRow } from "./product/product-row";
import {
  ProductCardSkeleton,
  ProductRailSkeleton,
} from "./product/product-skeletons";
import { ProductTabs } from "./product/product-tabs";

const facades = {
  ProductPageClient,
  ProductCard,
  ProductCardSwitch: ProductCard,
  ProductCardSkeleton,
  ProductRail,
  ProductRailSkeleton,
  QuickViewDialog,
  BundlePageClient,
  CollectionPageClient,
  CollectionsHubPageClient,
} satisfies FacadeComponents;

const parts = {
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Look,
  ProductBuy,
  ProductPrice,
  ProductRow,
  ProductTabs,
};

/** The pieces server files may render, through ./parts. */
export type AdireParts = typeof parts & Pick<typeof facades, "ProductCard">;

const components = { ...facades, ...parts };

export function AdireClient({ children }: { children: React.ReactNode }) {
  return (
    <ThemeClientProvider value={components}>{children}</ThemeClientProvider>
  );
}
