"use client";

// Theme-dispatching facade — see ../../../ProductRail/product-rail.tsx for the pattern.
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import { useThemeComponents } from "@/themes/theme-client-context";
import { BundlePageClient as ModaveBundlePageClient } from "@/themes/modave/product/ProductDetails/variants/Bundle/bundle-page-client";

const BY_THEME: Record<
  string,
  React.ComponentType<React.ComponentProps<typeof ModaveBundlePageClient>>
> = {
  modave: ModaveBundlePageClient,
};

export function BundlePageClient(
  props: React.ComponentProps<typeof ModaveBundlePageClient>,
) {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.BundlePageClient ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl {...props} />;
}
