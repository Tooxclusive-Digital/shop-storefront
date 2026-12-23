"use client";

/**
 * Balogun's client components, for its server files to render. Each is a
 * stand-in for the real one in ./client, which only shops on this theme
 * download (see themePart).
 */
import type { ComponentProps } from "react";
import { themePart } from "../theme-client-context";
import type { BalogunParts } from "./client";

const part = <K extends keyof BalogunParts & string>(name: K) =>
  themePart<ComponentProps<BalogunParts[K]>>(name);

export const ShopHeader = part("ShopHeader");
export const SiteFooterSwitch = part("SiteFooterSwitch");
export const Look = part("Look");
export const Price = part("Price");
export const PriceTabs = part("PriceTabs");
export const ProductBuy = part("ProductBuy");
export const ProductCard = part("ProductCard");
export const ProductRow = part("ProductRow");
export const ProductTabs = part("ProductTabs");
