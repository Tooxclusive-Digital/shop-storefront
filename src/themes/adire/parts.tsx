"use client";

/**
 * Adire's client components, for its server files to render. Each is a
 * stand-in for the real one in ./client, which only shops on this theme
 * download (see themePart).
 */
import type { ComponentProps } from "react";
import { themePart } from "../theme-client-context";
import type { AdireParts } from "./client";

const part = <K extends keyof AdireParts & string>(name: K) =>
  themePart<ComponentProps<AdireParts[K]>>(name);

export const SiteHeaderSwitch = part("SiteHeaderSwitch");
export const SiteFooterSwitch = part("SiteFooterSwitch");
export const Look = part("Look");
export const ProductBuy = part("ProductBuy");
export const ProductCard = part("ProductCard");
export const ProductPrice = part("ProductPrice");
export const ProductRow = part("ProductRow");
export const ProductTabs = part("ProductTabs");
