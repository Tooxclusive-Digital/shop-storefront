import type { MattressPageV1, MattressRangeV1 } from "./mattress-page.types";
import { ProductSectionV1 } from "./product-sections.types";

/**
 * Per-product page sections, keyed by slug.
 *
 * Keyed by slug rather than category on purpose: a category rule would
 * silently apply to anything merchandised into it, and matching on
 * category names is the inference this codebase has been moving away
 * from. A slug is explicit — a product gets extra sections because
 * someone wrote them for it.
 *
 * Products with no entry render exactly as they do today.
 */
export type ProductPageConfigV1 = {
  version: 1;
  bySlug?: Record<
    string,
    { sections: ProductSectionV1[]; mattress?: MattressPageV1 }
  >;
  /** For the products above that have a mattress page. */
  mattresses?: MattressRangeV1;
};

/** The picture beside a line under the Add to bag button. */
export type ProductNoteIcon =
  "delivery" | "pickup" | "returns" | "payment" | "gift" | "info";

/** One line under the Add to bag button: delivery times, pickup, returns. */
export type ProductNoteV1 = {
  icon?: ProductNoteIcon;
  title?: string;
  text?: string;
  /** Where the line leads, if anywhere. */
  href?: string;
};

/**
 * The words a shop adds to every product page. All of it is the
 * merchant's own: with nothing set, nothing is shown.
 */
export type ProductPageExtrasV1 = {
  notes?: ProductNoteV1[];
  /** "Ask the shop" under the notes. On unless switched off, and only
   *  where the shop has WhatsApp or the assistant to answer. */
  askShop?: boolean;
  sizeGuide?: {
    image?: { src?: string; alt?: string };
    text?: string;
  };
  /** The heading over the suggested products. */
  suggestionsTitle?: string;
  /** What the shopper looked at before. On unless switched off. */
  recentlyViewed?: boolean;
};
