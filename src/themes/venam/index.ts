/**
 * Venam theme — scaffold.
 *
 * Venam's own so far: the header (src/themes/venam/layout/ — flat nav,
 * no mega panel, always-visible search), the homepage section dispatcher
 * (src/themes/venam/home/), and the product layer
 * (src/themes/venam/product/ — card, rails, tabs, recommendations,
 * recently-viewed and the product page). Every path that renders a
 * product tile now reaches venam's card rather than modave's.
 *
 * Hero is modave's, wrapped (src/themes/venam/home/blocks/hero/) so the
 * text sits low and smaller on phones.
 *
 * Still modave's: the footer, and the shared PDP internals
 * (ProductGallery / ProductDetails) that carry cart-critical logic
 * rather than theme UI. Replace slots with real Venam components as
 * they're built:
 *
 *   1. Create the component under src/themes/venam/<area>/...
 *   2. Point the export below at it (drop the modave re-export)
 *   3. For product visuals, also add a 'venam' entry to the matching
 *      facade map in src/features/Products/ui/* (until then, the facades'
 *      fallback renders modave's product components)
 *
 * The 'venam' key must stay in sync with the storefront_themes.key row.
 */
import type { ThemeComponents } from "../registry";
import { SiteHeaderSwitch, SiteFooterSwitch } from "./layout/site-chrome";
import { Hero } from "./home/blocks/hero/hero";
import { HomeSections } from "./home/blocks/home-sections";
import { ContactSectionCompact } from "@/features/Contact/blocks/contact-form/contact-compact/contact-compact";

export const venam: ThemeComponents = {
  key: "venam",
  SiteHeaderSwitch,
  SiteFooterSwitch,
  Hero,
  HomeSections,
  HomeContactSection: ContactSectionCompact,
};
