"use client";

// Theme-dispatching facade — see ./product-rail.tsx for the pattern.
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import { useThemeComponents } from "@/themes/theme-client-context";
import { ProductRailSkeleton as ModaveProductRailSkeleton } from "@/themes/modave/product/ProductRail/product-rail-skeleton";
import { ProductRailSkeleton as LsaHomeProductRailSkeleton } from "@/themes/lsahome/product/ProductRail/product-rail-skeleton";
import { ProductRailSkeleton as VenamProductRailSkeleton } from "@/themes/venam/product/ProductRail/product-rail-skeleton";

const BY_THEME: Record<
  string,
  React.ComponentType<React.ComponentProps<typeof ModaveProductRailSkeleton>>
> = {
  modave: ModaveProductRailSkeleton,
  lsahome: LsaHomeProductRailSkeleton,
  venam: VenamProductRailSkeleton,
};

export function ProductRailSkeleton(
  props: React.ComponentProps<typeof ModaveProductRailSkeleton>,
) {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.ProductRailSkeleton ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl {...props} />;
}
