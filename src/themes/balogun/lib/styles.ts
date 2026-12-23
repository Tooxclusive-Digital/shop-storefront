// Class names Balogun's files share. Strings only: safe for server and
// client files alike.
import { BALOGUN_CONTAINER } from "../../theme-container";
import { saleText } from "../../adire/lib/styles";

export { saleText };

/** The page's side margins, the same as the shared pages get. */
export const container = BALOGUN_CONTAINER;

/** Bold is bold here, where Adire's headings and strong words are lighter. */
export const boldWords = "[&_:is(h1,h2,h3,h4,strong)]:font-bold!";

/** Headings: heavy, and a little condensed where the font can be. */
export const heading =
  "font-heading font-bold font-stretch-[88%] tracking-[-0.015em] text-balance text-foreground";

export const sectionTitle = `${heading} text-[26px] leading-[1.12] lg:text-[30px]`;

export const textLink =
  "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

/*
 * Corners, all worked out from the shop's own setting, so a shop with
 * square corners gets square ones everywhere.
 */
export const photoCorners = "rounded-[var(--radius)]";
export const fieldCorners = "rounded-[calc(var(--radius)*1.2)]";
export const cardCorners = "rounded-[calc(var(--radius)*1.4)]";
export const bandCorners = "rounded-[calc(var(--radius)*1.8)]";
export const tagCorners = "rounded-[calc(var(--radius)*0.6)]";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const buttonBase = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-button,var(--radius))] border px-[22px] py-2 text-center text-[16px] leading-tight font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;

export const solidButton = `${buttonBase} border-primary bg-primary text-primary-foreground hover:bg-primary/90`;

export const outlineButton = `${buttonBase} border-(color:--brand-ink) bg-background text-foreground hover:bg-secondary`;

const pillBase = `inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-[18px] text-[15px] leading-tight font-semibold whitespace-nowrap transition-colors ${focus}`;

/** A round choice: prices, tabs, categories, filters. */
export const pill = (on?: boolean) =>
  `${pillBase} ${
    on
      ? "border-primary bg-primary text-primary-foreground"
      : "border-foreground/35 bg-background text-foreground hover:border-foreground"
  }`;

/** A 44px square button holding one icon. */
export const iconButton =
  "inline-grid size-11 shrink-0 cursor-pointer place-items-center text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current disabled:cursor-default disabled:opacity-30";

/** A row that slides sideways without a bar under it. */
export const slides =
  "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
