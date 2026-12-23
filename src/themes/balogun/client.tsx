"use client";

/**
 * All of Balogun's browser code, loaded by ../theme-client.tsx on this
 * theme's shops only. Server files must not import from here: they use
 * ./parts.
 */
import * as React from "react";
import {
  ThemeClientProvider,
  type FacadeComponents,
} from "../theme-client-context";
import "../adire/shared-pages.css";
import "./brand-ink.css";
import { OrderItem } from "../adire/checkout/order-item";
import { wholeAmounts } from "../adire/product/product-price";
import { CollectionsHubPageClient } from "../modave/collections/collections-hub-page-client";
import { QuickViewDialog } from "../modave/product/ProductQuickView/quick-view-modal";
import { CartPage } from "./cart/cart-page";
import { AllCategories } from "./category/all-categories";
import { CategoryPage, ShopPage } from "./category/category-page";
import { ShopHeader, SiteFooterSwitch } from "./layout/site-chrome";
import { Look } from "./product/look";
import { Price } from "./product/price";
import { ProductBuy } from "./product/product-buy";
import { ProductCard } from "./product/product-card";
import { ProductRail, ProductRow } from "./product/product-row";
import {
  ProductCardSkeleton,
  ProductRailSkeleton,
} from "./product/product-skeletons";
import { PriceTabs, ProductTabs } from "./product/product-tabs";
import { ProductPage } from "./product-page/product-page";
import { SetPage } from "./product-page/set-page";
import { SavedPage } from "./saved/saved-page";
import { SearchPage } from "./search/search-page";

const facades = {
  ProductPageClient: ProductPage,
  ProductCard,
  ProductCardSwitch: ProductCard,
  ProductCardSkeleton,
  ProductRail,
  ProductRailSkeleton,
  QuickViewDialog,
  BundlePageClient: SetPage,
  CollectionPageClient: CategoryPage,
  CollectionsHubPageClient,
  CartPageClient: CartPage,
  ShopPageClient: ShopPage,
  CollectionsGridClient: AllCategories,
  WishlistClient: SavedPage,
  SearchPageClient: SearchPage,
  // Checkout is the same page Adire has, in this shop's colours and font.
  CheckoutItem: OrderItem,
  checkoutAmount: wholeAmounts,
} satisfies FacadeComponents;

const parts = {
  ShopHeader,
  SiteFooterSwitch,
  Look,
  Price,
  PriceTabs,
  ProductBuy,
  ProductRow,
  ProductTabs,
};

/** The pieces server files may render, through ./parts. */
export type BalogunParts = typeof parts & Pick<typeof facades, "ProductCard">;

const components = { ...facades, ...parts };

export function BalogunClient({ children }: { children: React.ReactNode }) {
  return (
    <ThemeClientProvider value={components}>{children}</ThemeClientProvider>
  );
}
