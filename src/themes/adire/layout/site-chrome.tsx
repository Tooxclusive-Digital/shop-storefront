"use client";

import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CheckoutFooter } from "@/features/checkout/ui/checkout-footer";
import { CheckoutHeader } from "@/features/checkout/ui/checkout-header";
import { SiteFooter } from "./footer/site-footer";
import { SiteHeader } from "./header/site-header";

/** Checkout and payment links keep the plain header: nothing to wander to. */
const isCheckoutPath = (pathname: string | null) =>
  !!pathname &&
  (pathname.startsWith("/checkout") || pathname.startsWith("/pay"));

export function SiteHeaderSwitch({ config }: { config: StorefrontConfigV1 }) {
  return isCheckoutPath(usePathname()) ? (
    <CheckoutHeader config={config} />
  ) : (
    <SiteHeader config={config} />
  );
}

export function SiteFooterSwitch({ config }: { config: StorefrontConfigV1 }) {
  return isCheckoutPath(usePathname()) ? (
    <CheckoutFooter config={config} />
  ) : (
    <SiteFooter config={config} />
  );
}
