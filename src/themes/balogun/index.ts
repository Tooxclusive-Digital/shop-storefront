/**
 * Balogun theme: for shops with a lot to choose from. Searching, the
 * categories and the prices come first, and anything can be added from any
 * list. The shop's own colours, fonts and corners do the rest.
 *
 * Its browser code loads on demand (../theme-client.tsx), so server files
 * here take client components from ./parts, never from the files. What it
 * decides about products, carts and checkout it shares with ../adire.
 *
 * The key must stay in sync with the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";
import { Hero } from "./home/hero";
import { HomeSections } from "./home/home-sections";
import { SiteHeaderSwitch } from "./layout/site-header-switch";
import { SiteFooterSwitch } from "./parts";

export const balogun: ThemeComponents = {
  key: "balogun",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
