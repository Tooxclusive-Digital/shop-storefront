// Class names Adire's files share. Strings only: safe for server and
// client files alike.
import { ADIRE_CONTAINER } from "../../theme-container";

/** The page's side margins, the same as the shared pages get. */
export const container = ADIRE_CONTAINER;

export const sectionTitle =
  "font-heading text-[28px] leading-[1.1] font-normal tracking-[-0.01em] text-balance text-foreground lg:text-[40px]";

export const textLink =
  "underline decoration-1 underline-offset-[5px] hover:decoration-2";

/**
 * Sale prices and the Sale link: the store's red, deepened with its own
 * text colour so it belongs to any palette, light or dark.
 */
export const saleText =
  "text-[color:color-mix(in_oklab,var(--destructive)_78%,var(--foreground))]";

const buttonBase =
  "inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-button,var(--radius))] border px-7 py-2 text-center text-[17px] leading-tight font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50";

export const solidButton = `${buttonBase} border-primary bg-primary text-primary-foreground hover:bg-primary/90`;

export const outlineButton = `${buttonBase} border-foreground bg-background text-foreground hover:bg-foreground hover:text-background`;

/** A 44px square button holding one icon. */
export const iconButton =
  "inline-grid size-11 cursor-pointer place-items-center text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-default disabled:opacity-30";
