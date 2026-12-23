"use client";

/**
 * Theme-dispatching facade — see Products/ui/ProductRail/product-rail.tsx
 * for the pattern. Theme implementations live under
 * src/themes/<key>/collections and must NOT import this facade.
 */
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import { useThemeComponents } from "@/themes/theme-client-context";
import { CollectionsHubPageClient as ModaveCollectionsHubPageClient } from "@/themes/modave/collections/collections-hub-page-client";
import { CollectionsHubPageClient as LsaHomeCollectionsHubPageClient } from "@/themes/lsahome/collections/collections-hub-page-client";

const BY_THEME: Record<
  string,
  React.ComponentType<
    React.ComponentProps<typeof ModaveCollectionsHubPageClient>
  >
> = {
  modave: ModaveCollectionsHubPageClient,
  lsahome: LsaHomeCollectionsHubPageClient,
};

export function CollectionsHubPageClient(
  props: React.ComponentProps<typeof ModaveCollectionsHubPageClient>,
) {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.CollectionsHubPageClient ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl {...props} />;
}
