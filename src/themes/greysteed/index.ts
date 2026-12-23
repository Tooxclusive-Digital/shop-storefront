/**
 * Greysteed theme: the storefront of one shop, kept as it was on 2026-12-23,
 * when it stopped sharing Modave's files. Changes to Modave no longer reach
 * it, and it imports from no other theme.
 *
 * Its browser code loads on demand (../theme-client.tsx), so server files
 * here take client components from ./parts, never from the files.
 *
 * The key must stay in sync with the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { Hero, SiteFooterSwitch, SiteHeaderSwitch } from "./parts";
import { HomeSections } from "./home/blocks/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const greysteed: ThemeComponents = {
  key: "greysteed-v1",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
