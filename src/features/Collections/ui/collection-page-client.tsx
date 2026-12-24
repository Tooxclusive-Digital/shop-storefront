"use client";

/**
 * Theme-dispatching facade — see Products/ui/ProductRail/product-rail.tsx
 * for the pattern. Theme implementations live under
 * src/themes/<key>/collections and must NOT import this facade.
 */
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import {
  useThemeComponents,
  type FacadeComponents,
} from "@/themes/theme-client-context";
import { CollectionPageClient as ModaveCollectionPageClient } from "@/themes/modave/collections/collection-page-client";
import { CategoryPage as LsaHomeCategoryPage } from "@/themes/lsahome/collections/category/client";

const BY_THEME: Record<
  string,
  FacadeComponents["CollectionPageClient"]
> = {
  modave: ModaveCollectionPageClient,
  lsahome: LsaHomeCategoryPage,
};

export function CollectionPageClient(
  props: React.ComponentProps<FacadeComponents["CollectionPageClient"]>,
) {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.CollectionPageClient ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl {...props} />;
}
