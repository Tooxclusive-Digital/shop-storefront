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
import { CollectionsHubPageClient } from "../modave/collections/collections-hub-page-client";
import { QuickViewDialog } from "../modave/product/ProductQuickView/quick-view-modal";
import "./headings.css";
import "./shared-pages.css";
import { BagPage } from "./bag/bag-page";
import { AllCategories } from "./category/all-categories";
import { CategoryPage, ShopPage } from "./category/category-page";
import { OrderItem } from "./checkout/order-item";
import { SiteFooterSwitch, SiteHeaderSwitch } from "./layout/site-chrome";
import { Look } from "./product/look";
import { ProductBuy } from "./product/product-buy";
import { ProductCard } from "./product/product-card";
import { ProductPrice, wholeAmounts } from "./product/product-price";
import { ProductRail, ProductRow } from "./product/product-row";
import {
  ProductCardSkeleton,
  ProductRailSkeleton,
} from "./product/product-skeletons";
import { ProductTabs } from "./product/product-tabs";
import { BundlePage } from "./product-page/bundle-page";
import { ProductPage } from "./product-page/product-page";
import { SavedPage } from "./saved/saved-page";

const facades = {
  ProductPageClient: ProductPage,
  ProductCard,
  ProductCardSwitch: ProductCard,
  ProductCardSkeleton,
  ProductRail,
  ProductRailSkeleton,
  QuickViewDialog,
  BundlePageClient: BundlePage,
  CollectionPageClient: CategoryPage,
  CollectionsHubPageClient,
  CartPageClient: BagPage,
  ShopPageClient: ShopPage,
  CollectionsGridClient: AllCategories,
  WishlistClient: SavedPage,
  CheckoutItem: OrderItem,
  checkoutAmount: wholeAmounts,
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
