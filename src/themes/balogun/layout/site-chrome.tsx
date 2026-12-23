"use client";

import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CheckoutFooter } from "../../adire/checkout/checkout-footer";
import { CheckoutHeader } from "../../adire/checkout/checkout-header";
import { isCheckoutPath } from "../lib/pages";
import { SiteFooter } from "./footer/site-footer";
import type { MenuCategory } from "./header/menu";
import { SiteHeader } from "./header/site-header";

/** Checkout is the one Adire has: the same page in the shop's own colours. */
export function ShopHeader({
  config,
  categories,
}: {
  config: StorefrontConfigV1;
  categories: MenuCategory[];
}) {
  return isCheckoutPath(usePathname()) ? (
    <CheckoutHeader config={config} back="Back to your cart" />
  ) : (
    <SiteHeader config={config} categories={categories} />
  );
}

export function SiteFooterSwitch({ config }: { config: StorefrontConfigV1 }) {
  return isCheckoutPath(usePathname()) ? (
    <CheckoutFooter config={config} />
  ) : (
    <SiteFooter config={config} />
  );
}
