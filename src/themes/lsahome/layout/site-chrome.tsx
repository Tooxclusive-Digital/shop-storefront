"use client";

import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { HeaderComposition } from "./header-composition";
import { Footer } from "./footer";
import { CompareTray } from "../product/ProductCompare/compare-tray";
import { CheckoutHeader } from "@/features/checkout/ui/checkout-header";
import { CheckoutFooter } from "@/features/checkout/ui/checkout-footer";

// Same checkout-path carve-out every theme uses (see modave/andrea's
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

export function SiteFooterSwitch({ config }: { config: StorefrontConfigV1 }) {
  const pathname = usePathname();
  if (isCheckoutPath(pathname)) return <CheckoutFooter config={config} />;

  return (
    <>
      <Footer config={config} footer={config.footer} />
      {/* Rendered alongside the footer so one mount serves every page.
          Suppressed on /compare, where the table already shows the same
          products and the tray would just cover it. */}
      {pathname !== "/compare" ? <CompareTray /> : null}
    </>
  );
}
