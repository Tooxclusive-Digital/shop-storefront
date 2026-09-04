"use client";

import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { HeaderComposition } from "./header-composition";
import { SiteFooter } from "@/themes/modave/layout/Footer/site-footer";
import { CheckoutHeader } from "@/features/checkout/ui/checkout-header";
import { CheckoutFooter } from "@/features/checkout/ui/checkout-footer";

// Same checkout-path carve-out every theme uses (see modave/lsahome's
// site-chrome.tsx) — the one piece of chrome shared across themes, since
// checkout gets a dedicated minimal header/footer regardless of theme.
function isCheckoutPath(pathname: string | null) {
  return (
    !!pathname &&
    (pathname.startsWith("/checkout") || pathname.startsWith("/pay"))
  );
}

export function SiteHeaderSwitch({ config }: { config: StorefrontConfigV1 }) {
  const pathname = usePathname();
  return isCheckoutPath(pathname) ? (
    <CheckoutHeader config={config} />
  ) : (
    <HeaderComposition config={config} />
  );
}

// NOTE: the footer is still modave's — this pass covers the header area
// only. It's the one remaining cross-theme import in venam and should be
// replaced with venam's own footer when that gets built.
export function SiteFooterSwitch({ config }: { config: StorefrontConfigV1 }) {
  const pathname = usePathname();
  return isCheckoutPath(pathname) ? (
    <CheckoutFooter config={config} />
  ) : (
    <SiteFooter config={config} />
  );
}
