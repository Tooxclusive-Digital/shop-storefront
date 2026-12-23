// Pure constants — safe to import from BOTH server and client modules
// (see theme-keys.ts). The hooks in use-theme-container.ts read the theme
// from the hydrated store; server pages pass the resolved key in.

/**
 * The page container width for each theme.
 *
 * Shared feature pages (shop, search, checkout, blog) render inside every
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
 * behaviour for pages that predate this map.
 */
export const THEME_MAX_WIDTH: Record<string, string> = {
  lsahome: "max-w-[88rem]",
  modave: "none",
  // venam's header, category row and product rails are all
  // `w-[95%] max-w-[88rem]`, so shared pages have to match or they pull
  // away from the chrome on wide screens.
  venam: "max-w-[88rem]",
  adire: "max-w-[100rem]",
  balogun: "max-w-[100rem]",
};

export const FALLBACK_MAX_WIDTH = "max-w-7xl";

/**
 * The blog's width, where it differs from the theme's other shared pages:
 * these two run it full width, like modave, and cap the rest at the
 * fallback.
 */
const BLOG_MAX_WIDTH: Record<string, string> = {
  "serene-v1": "none",
  "greysteed-v1": "none",
};

/**
 * Themes whose side margins are fixed steps rather than 95% of the
 * screen. Adire's own header, footer and home sections use the same class.
 */
export const ADIRE_CONTAINER =
  "mx-auto w-full max-w-[100rem] px-4 md:px-8 lg:px-12";

/** The same for Balogun, which keeps closer to a phone's edges. */
export const BALOGUN_CONTAINER =
  "mx-auto w-full max-w-[100rem] px-3.5 md:px-6 lg:px-10";

const FULL_CONTAINER: Record<string, string> = {
  adire: ADIRE_CONTAINER,
  balogun: BALOGUN_CONTAINER,
};

const containerClass = (max: string) =>
  max === "none" ? "mx-auto w-[95%]" : `mx-auto w-[95%] ${max}`;

/** The full container: centred, 95% wide, capped to the theme's width. */
export function themeContainerClass(themeKey: string | null | undefined) {
  const own = themeKey && FULL_CONTAINER[themeKey];
  if (own) return own;
  return containerClass(
    (themeKey && THEME_MAX_WIDTH[themeKey]) || FALLBACK_MAX_WIDTH,
  );
}

/** The same, for the blog's pages. */
export function blogContainerClass(themeKey: string) {
  const max = BLOG_MAX_WIDTH[themeKey];
  return max ? containerClass(max) : themeContainerClass(themeKey);
}
