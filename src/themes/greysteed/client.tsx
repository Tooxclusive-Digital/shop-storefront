"use client";

/**
 * All of Greysteed's browser code, loaded by ../theme-client.tsx on this theme's
 * shop only. Server files must not import from here: they use ./parts.
 */
import * as React from "react";
import {
  ThemeClientProvider,
  type FacadeComponents,
} from "../theme-client-context";
import { ProductCardSkeleton } from "@/features/skeletons/product-card.skeleton";
import { CollectionPageClient } from "./collections/collection-page-client";
import { CollectionsHubPageClient } from "./collections/collections-hub-page-client";
import BrandCarousel from "./home/blocks/brand-carousel/brand-carousel";
import ProductCategoryGridClient from "./home/blocks/categories/product-category-grid/product-category-grid.client";
import TopCategoriesClient from "./home/blocks/categories/top-categories/top-categories.client";
import { FeatureShowcaseSection } from "./home/blocks/feature-showcase/feature-showcase";
import { Hero } from "./home/blocks/hero/hero";
import { FeaturedProductSection } from "./home/blocks/product-rails/featured-product/featured-product";
import { HappyCustomersSection } from "./home/blocks/social-proof/happy-customers/happy-customers";
import { TestimonialsSection } from "./home/blocks/social-proof/testimonials/testimonials";
import { SiteFooterSwitch, SiteHeaderSwitch } from "./layout/site-chrome";
import { ProductCard } from "./product/ProductCard/product-card";
import { ProductCardSwitch } from "./product/ProductCard/product-card-switch";
import { BundlePageClient } from "./product/ProductDetails/variants/Bundle/bundle-page-client";
import { QuickViewDialog } from "./product/ProductQuickView/quick-view-modal";
import { ProductRail } from "./product/ProductRail/product-rail";
import { ProductRailSkeleton } from "./product/ProductRail/product-rail-skeleton";
import { ProductRailTabs } from "./product/ProductTabsRail/product-rail-tabs";
import { ProductPageClient } from "./product/product-page-client";

const facades = {
  ProductPageClient,
  ProductCard,
  ProductCardSwitch,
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
  Hero,
  BrandCarousel,
  FeatureShowcaseSection,
  FeaturedProductSection,
  HappyCustomersSection,
  ProductCategoryGridClient,
  ProductRail,
  ProductRailTabs,
  TestimonialsSection,
  TopCategoriesClient,
};

/** The pieces server files may render, through ./parts. */
export type GreysteedParts = typeof parts;

const components = { ...facades, ...parts };

export function GreysteedClient({ children }: { children: React.ReactNode }) {
  return (
    <ThemeClientProvider value={components}>{children}</ThemeClientProvider>
  );
}
