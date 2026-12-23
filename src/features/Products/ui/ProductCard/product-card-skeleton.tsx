"use client";

// Theme-dispatching facade — see ../ProductRail/product-rail-skeleton.tsx
// for the pattern.
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import { useThemeComponents } from "@/themes/theme-client-context";
import { ProductCardSkeleton as ModaveProductCardSkeleton } from "@/features/skeletons/product-card.skeleton";
import { ProductCardSkeleton as LsaHomeProductCardSkeleton } from "@/themes/lsahome/product/ProductCard/product-card-skeleton";
import { ProductCardSkeleton as VenamProductCardSkeleton } from "@/themes/venam/product/ProductCard/product-card-skeleton";

const BY_THEME: Record<string, React.ComponentType> = {
  modave: ModaveProductCardSkeleton,
  lsahome: LsaHomeProductCardSkeleton,
  venam: VenamProductCardSkeleton,
};

/** No props: the two theme implementations take different, non-overlapping
 * prop shapes (modave: size/showQuickView, lsahome: imageAspectClassName),
 * so callers that need theme-specific tuning should import the theme's
 * skeleton directly instead of going through this facade. */
export function ProductCardSkeleton() {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.ProductCardSkeleton ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl />;
}
