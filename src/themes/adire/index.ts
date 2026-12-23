/**
 * Adire theme: for shops that sell with photography. The photos come
 * first, the words sit under them, and the shop's own colours, fonts and
 * corners do the rest, so it suits any trade.
 *
 * Its browser code loads on demand (../theme-client.tsx), so server files
 * here take client components from ./parts, never from the files.
 *
 * The key must stay in sync with the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { SiteFooterSwitch, SiteHeaderSwitch } from "./parts";
import { Hero } from "./home/hero";
import { HomeSections } from "./home/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const adire: ThemeComponents = {
  key: "adire",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
