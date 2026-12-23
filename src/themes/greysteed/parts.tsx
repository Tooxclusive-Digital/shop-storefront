"use client";

/**
 * Greysteed's client components, for its server files to render. Each is a
 * stand-in for the real one in ./client, which only this theme's shop
 * downloads (see themePart).
 */
import type { ComponentProps } from "react";
import { themePart } from "../theme-client-context";
import type { GreysteedParts } from "./client";

const part = <K extends keyof GreysteedParts & string>(name: K) =>
  themePart<ComponentProps<GreysteedParts[K]>>(name);

export const SiteHeaderSwitch = part("SiteHeaderSwitch");
export const SiteFooterSwitch = part("SiteFooterSwitch");
export const Hero = part("Hero");
export const BrandCarousel = part("BrandCarousel");
export const FeatureShowcaseSection = part("FeatureShowcaseSection");
export const FeaturedProductSection = part("FeaturedProductSection");
export const HappyCustomersSection = part("HappyCustomersSection");
export const ProductCategoryGridClient = part("ProductCategoryGridClient");
export const ProductRail = part("ProductRail");
export const ProductRailTabs = part("ProductRailTabs");
export const TestimonialsSection = part("TestimonialsSection");
export const TopCategoriesClient = part("TopCategoriesClient");
