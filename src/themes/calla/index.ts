/**
 * Suku (key "calla", its first name): a booking theme for appointment
 * businesses known for their looks. The shop's colour edge to edge, big
 * photos, serif headings and square corners. Colours and fonts come from
 * the theme's settings, so a merchant's own colours apply.
 *
 * Its own: the header, the footer, the hero with its booking bar, and the
 * booking and shop sections. Other section types fall through to modave.
 *
 * The key stays "calla": shops' settings, the backend's
 * PAY_TO_BOOK_THEME_KEYS and the storefront_themes row all use it. Only
 * the name merchants see changed.
 */
import type { ThemeComponents } from "../registry";
import { SiteHeaderSwitch, SiteFooterSwitch } from "./layout/site-chrome";
import { Hero } from "./home/hero/hero";
import { HomeSections } from "./home/blocks/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const calla: ThemeComponents = {
  key: "calla",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  // Reads services and the team, so it renders on the server.
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
