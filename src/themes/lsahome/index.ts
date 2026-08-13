/**
 * LsaHome theme — port of the LsaHome reference storefront (bed/bath/home
 * essentials retailer). This pass covers homepage + chrome only: header,
 * footer, hero, and home sections. Every piece is lsahome-owned — no
 * reuse of modave/venam/andrea components or section types, so this
 * theme can be freely iterated on or deleted while the UI direction is
 * still being decided.
 *
 * Product visuals (ProductCard/ProductRail/QuickView) are NOT themed yet
 * — add 'lsahome' entries to the facade maps in
 * src/features/Products/ui/* in a follow-up pass. Until then those fall
 * back to modave's rendering (same behavior venam has today).
 *
 * Currently previewed via the local JSON preset only (see
 * src/config/stores/lsahome.json) — no backend storefront_themes row
 * exists yet.
 */
import type { ThemeComponents } from "../registry";
import { SiteHeaderSwitch, SiteFooterSwitch } from "./layout/site-chrome";
import { Hero } from "./home/blocks/hero/hero";
import { HomeSections } from "./home/blocks/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const lsahome: ThemeComponents = {
  key: "lsahome",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
