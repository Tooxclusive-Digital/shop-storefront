/**
 * Clair de Lune: the clean booking theme for appointment businesses.
 * White page, one sans typeface, pill buttons, softly rounded photos and
 * a deep green accent; colours and fonts come from the theme preset, so a
 * merchant's own colours apply.
 *
 * Its own: the header (name, nav, WhatsApp and Book now), the light
 * footer with a book bar on phones, the split hero (photo side is a
 * setting), and the booking sections. Other section types fall through to
 * modave. Its pages (services, the product-page-style service page, team,
 * gallery, contact) are chosen by themeKey "clair".
 *
 * See docs/booking-themes/plan.md. The 'clair' key must stay in sync with
 * the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { SiteHeaderSwitch, SiteFooterSwitch } from "./layout/site-chrome";
import { Hero } from "./home/hero";
import { HomeSections } from "./home/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const clair: ThemeComponents = {
  key: "clair",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
