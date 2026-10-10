/**
 * Calla: a booking theme for appointment businesses (salons, barbers,
 * nails, lashes, spas, clinics, trainers). Warm editorial: large serif
 * headings, a printed-menu services list, square buttons. Colours and
 * fonts come from the theme preset, so a merchant's own colours apply.
 *
 * Calla's own: the header (nav split around a centred logo, Book always
 * on the right), the footer, and the booking sections (intro, services
 * menu, team, work gallery, visit, policies). The hero is modave's
 * full-width slides, and other section types fall through to modave.
 *
 * Clair de Lune, the clean booking theme, will reuse these sections.
 * See docs/booking-themes/plan.md. The 'calla' key must stay in sync with
 * the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { SiteHeaderSwitch, SiteFooterSwitch } from "./layout/site-chrome";
import { Hero } from "../modave/home/blocks/hero/hero";
import { HomeSections } from "./home/blocks/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const calla: ThemeComponents = {
  key: "calla",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
