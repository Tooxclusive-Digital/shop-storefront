"use client";

import * as React from "react";
// Types only: importing the components themselves here would put them back
// in every shop's JavaScript.
import type { ProductPageClient } from "@/themes/modave/product/product-page-client";
import type { ProductCard } from "@/themes/modave/product/ProductCard/product-card";
import type { ProductCardSwitch } from "@/themes/modave/product/ProductCard/product-card-switch";
import type { ProductRail } from "@/themes/modave/product/ProductRail/product-rail";
import type { ProductRailSkeleton } from "@/themes/modave/product/ProductRail/product-rail-skeleton";
import type { QuickViewDialog } from "@/themes/modave/product/ProductQuickView/quick-view-modal";
import type { BundlePageClient } from "@/themes/modave/product/ProductDetails/variants/Bundle/bundle-page-client";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import type { CollectionPageClient } from "@/themes/modave/collections/collection-page-client";
import type { CollectionsHubPageClient } from "@/themes/modave/collections/collections-hub-page-client";
import type { CartPageProps } from "@/features/cart/ui/cart-page-client";
import type { CartItemRowProps } from "@/features/checkout/ui/cart-item-row";
import type { CollectionsGridProps } from "@/features/Collections/ui/collections-grid.client";
import type { SearchPageProps } from "@/features/Search/ui/search-page-client";
import type { ShopPageProps } from "@/features/Shop/ui/shop-page-client";

/**
 * What the facades in src/features (Products/ui, Collections/ui) ask a
 * theme for. A theme that loads on demand provides all of them; the props
 * are the ones the facades already pass.
 */
export type FacadeComponents = {
  ProductPageClient: React.ComponentType<
    React.ComponentProps<typeof ProductPageClient>
  >;
  ProductCard: React.ComponentType<React.ComponentProps<typeof ProductCard>>;
  ProductCardSwitch: React.ComponentType<
    React.ComponentProps<typeof ProductCardSwitch>
  >;
  ProductCardSkeleton: React.ComponentType;
  ProductRail: React.ComponentType<React.ComponentProps<typeof ProductRail>>;
  ProductRailSkeleton: React.ComponentType<
    React.ComponentProps<typeof ProductRailSkeleton>
  >;
  QuickViewDialog: React.ComponentType<
    React.ComponentProps<typeof QuickViewDialog>
  >;
  BundlePageClient: React.ComponentType<
    React.ComponentProps<typeof BundlePageClient>
  >;
  CollectionPageClient: React.ComponentType<
    React.ComponentProps<typeof CollectionPageClient> & {
      /** The shop's categories, for a theme that shows them here. */
      categories?: StorefrontCategory[];
    }
  >;
  CollectionsHubPageClient: React.ComponentType<
    React.ComponentProps<typeof CollectionsHubPageClient>
  >;

  // Pages the themes share. A theme without its own gets the shared one.
  CartPageClient?: React.ComponentType<CartPageProps>;
  ShopPageClient?: React.ComponentType<ShopPageProps>;
  CollectionsGridClient?: React.ComponentType<CollectionsGridProps>;
  WishlistClient?: React.ComponentType;
  SearchPageClient?: React.ComponentType<SearchPageProps>;
  /** One product in the checkout's order summary. */
  CheckoutItem?: React.ComponentType<CartItemRowProps>;
  /** How the theme writes an amount the checkout has formatted. */
  checkoutAmount?: (amount: string) => string;
};

export type ThemeClientComponents = FacadeComponents &
  // The theme's own header, footer and home sections, typed by its parts
  // file (src/themes/<theme>/parts.tsx).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Record<string, React.ComponentType<any>>;

const ThemeClientContext = React.createContext<ThemeClientComponents | null>(
  null,
);

export const ThemeClientProvider = ThemeClientContext.Provider;

/**
 * For the facades: the active theme's components, or null when the theme
 * is one of those the facades import themselves.
 */
export function useThemeComponents(): FacadeComponents | null {
  return React.useContext(ThemeClientContext);
}

const asWritten = (amount: string) => amount;

/** For the checkout: amounts the way the active theme writes them. */
export function useThemeAmount() {
  return useThemeComponents()?.checkoutAmount ?? asWritten;
}

/**
 * A stand-in for one of a theme's client components, for server files to
 * render. Importing the component itself from the server would send it to
 * every shop; this sends a few bytes and finds the real one in the code
 * ThemeClient loaded for this shop.
 */
export function themePart<P extends object>(name: string) {
  function ThemePart(props: P) {
    const Part = React.useContext(ThemeClientContext)?.[name];
    if (!Part) {
      throw new Error(`Theme part "${name}" was rendered outside its theme`);
    }
    return <Part {...props} />;
  }
  ThemePart.displayName = `ThemePart(${name})`;
  return ThemePart;
}
