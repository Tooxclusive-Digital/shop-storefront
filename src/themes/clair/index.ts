/**
 * Asiko (key "clair", from its first name, Clair de Lune): a booking theme
 * for any business that takes appointments. Free times first, one sans
 * typeface, softly rounded photos and a soft colour for the header and
 * hero. Colours and fonts come from the theme's settings, so a merchant's
 * own colours apply.
 *
 * Its own: the header, the footer with a book bar on phones, the hero with
 * its card of free times (the photo's side is a setting), and the booking
 * and shop sections. Other section types fall through to modave. Its pages
 * (services, the service page, team, gallery, contact) are chosen by
 * themeKey "clair".
 *
 * The key stays "clair": shops' settings, the backend's
 * PAY_TO_BOOK_THEME_KEYS and the storefront_themes row all use it. Only
 * the name merchants see changed.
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
  // Reads services and the hours, so it renders on the server.
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
