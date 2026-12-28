// Class names Suku's files share. Strings only: safe for server and client
// files alike.

export const WRAP = "mx-auto max-w-[1280px] px-5 md:px-10";
export const SECTION = "py-16 md:py-24";
/** One on the white page: two in a row share the space between them. */
export const PAGE_SECTION = `on-page ${SECTION} [.on-page+&]:pt-0`;
export const H2 =
  "font-heading text-[38px] leading-[1.05] font-normal text-balance md:text-[52px]";
export const LINK =
  "text-[17px] font-semibold underline underline-offset-[5px] hover:decoration-2";

/** Four across, two on a phone. */
export const GRID_4 =
  "grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-4 md:gap-x-6";

const BUTTON_BASE =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[var(--radius-button,0px)] px-6 text-[16px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50";

/** In the shop's colour. */
export const BUTTON_PRIMARY = `${BUTTON_BASE} bg-primary text-primary-foreground hover:opacity-90`;
export const BUTTON_DARK = `${BUTTON_BASE} bg-secondary text-secondary-foreground hover:opacity-90`;
export const BUTTON_OUTLINE = `${BUTTON_BASE} border-[1.5px] border-foreground text-foreground hover:bg-foreground hover:text-background`;
/** In the page's own colour, for on top of the shop's colour. */
export const BUTTON_PAGE = `${BUTTON_BASE} bg-background text-foreground hover:opacity-90`;
