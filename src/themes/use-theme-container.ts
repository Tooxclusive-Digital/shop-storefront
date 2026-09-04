"use client";

import { useThemeKey } from "./use-theme-key";

/**
 * The page container width for the active theme.
 *
 * Shared feature pages (shop, search, checkout) render inside every
 * theme, so they cannot hardcode a max-width without being wrong
 * somewhere. lsahome caps at 88rem across 39 of its own pages. A page
 * that set neither stretched edge to edge on a wide screen while the
 * rest of the theme stayed contained.
 *
 * modave's own chrome — site-header and footer-one — is `w-[95%]
 * mx-auto` with no cap, so a capped shop page pulled away from the nav
 * and footer above ~1345px. It takes "none" to stay in line with them.
 *
 * Add a theme here when it joins — the fallback is the previous
 * behaviour for pages that predate this hook.
 */
const BY_THEME: Record<string, string> = {
  lsahome: "max-w-[88rem]",
  modave: "none",
  // venam's header, category row and product rails are all
  // `w-[95%] max-w-[88rem]`, so shared pages have to match or they pull
  // away from the chrome on wide screens.
  venam: "max-w-[88rem]",
};

const FALLBACK = "max-w-7xl";

/** Just the max-width class, for callers composing their own container. */
export function useThemeMaxWidth(): string {
  const key = useThemeKey();
  return BY_THEME[key] ?? FALLBACK;
}

/** The full container: centred, 95% wide, capped to the theme's width. */
export function useThemeContainer(): string {
  const max = useThemeMaxWidth();
  return max === "none" ? "mx-auto w-[95%]" : `mx-auto w-[95%] ${max}`;
}
