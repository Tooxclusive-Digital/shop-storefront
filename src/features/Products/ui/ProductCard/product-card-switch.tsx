"use client";

// Theme-dispatching facade — see ../ProductRail/product-rail.tsx for the pattern.
import * as React from "react";
import { useThemeKey } from "@/themes/use-theme-key";
import { useThemeComponents } from "@/themes/theme-client-context";
import { ProductCardSwitch as ModaveProductCardSwitch } from "@/themes/modave/product/ProductCard/product-card-switch";
import { ProductCardSwitch as LsaHomeProductCardSwitch } from "@/themes/lsahome/product/ProductCard/product-card-switch";
import { ProductCardSwitch as VenamProductCardSwitch } from "@/themes/venam/product/ProductCard/product-card-switch";

const BY_THEME: Record<
  string,
  React.ComponentType<React.ComponentProps<typeof ModaveProductCardSwitch>>
> = {
  modave: ModaveProductCardSwitch,
  lsahome: LsaHomeProductCardSwitch,
  venam: VenamProductCardSwitch,
};

export function ProductCardSwitch(
  props: React.ComponentProps<typeof ModaveProductCardSwitch>,
) {
  const key = useThemeKey();
  const own = useThemeComponents();
  const Impl = own?.ProductCardSwitch ?? BY_THEME[key] ?? BY_THEME.modave;
  return <Impl {...props} />;
}
