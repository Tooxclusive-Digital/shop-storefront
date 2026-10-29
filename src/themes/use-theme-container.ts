"use client";

import { useThemeKey } from "./use-theme-key";
import {
  FALLBACK_MAX_WIDTH,
  THEME_MAX_WIDTH,
  themeContainerClass,
} from "./theme-container";

/** Just the max-width class, for callers composing their own container. */
export function useThemeMaxWidth(): string {
  const key = useThemeKey();
  return THEME_MAX_WIDTH[key] ?? FALLBACK_MAX_WIDTH;
}

/** The full container: centred, 95% wide, capped to the theme's width
 *  (theme-container.ts). */
export function useThemeContainer(): string {
  return themeContainerClass(useThemeKey());
}
