import { CtaConfig } from "../../image-types";

/**
 * Extra sections a product page can carry, beyond the gallery, buy box
 * and accordion every product gets.
 *
 * Copy lives here in the theme config rather than the database: this is
 * a dedicated theme, the content is authored once per product by
 * whoever writes the store's copy, and the customizer already edits
 * page config the same way it does home and contact.
 *
 * Two of these types deliberately carry no content — `layers` and
 * `sizeGuide` render from the product's own spec rows, so the facts stay
 * in one place and a merchant editing specs in the admin sees the page
 * change without touching JSON.
 */

/**
 * Image-and-copy block, the workhorse of a long-form product page.
 *
 * Built to match LSA's existing mattress pages: alternating sides, a
 * full-bleed background colour per block, and the image on a card
 * rather than bleeding to the edge. Several of these stacked with the
 * sides alternating is the whole layout.
 */
export type ProductIntroSectionV1 = {
  type: "intro";
  enabled?: boolean;
  eyebrow?: string;
  heading?: string;
  /** Paragraphs, rendered in order. */
  body: string[];
  /**
   * A numbered breakdown (mattress layers, comfort zones, and similar)
   * — rendered as short labelled rows instead of `body`'s prose
   * paragraphs, so the section reads like the labelled callouts on a
   * diagram rather than an essay next to one. When present, this
   * replaces `body` in the rendered output; `body` still has to be
   * supplied (even as `[]`) since the type requires it, but is ignored.
   */
  steps?: { label: string; description: string }[];
  image?: { src: string; alt?: string };
  cta?: CtaConfig;
  layout?: {
    /**
     * "split"          — copy and image side by side (default)
     * "stacked"        — copy centred above a full-width image, for a
     *                     diagram that already carries its own labels
     * "banner"         — edge-to-edge image with the copy overlaid
     * "mattressLayers" — a carousel (prev/next arrows + dot indicators)
     *                     through `steps`, one layer's title/description
     *                     at a time, with the hand-drawn exploded
     *                     mattress-layer diagram beside it, large. The
     *                     diagram itself always shows all 6 layers
     *                     labelled — it has no active/inactive state and
     *                     ignores `image` — only the copy panel advances.
     *                     Requires `steps`; falls through to `split`
     *                     otherwise.
     */
    variant?: "split" | "stacked" | "banner" | "mattressLayers";
    /** Which side the image sits on in the split variant. Default "right". */
    imageSide?: "left" | "right";
    /**
     * Band background, e.g. "bg-primary text-primary-foreground". Set it
     * and the section runs full width in that colour.
     */
    backgroundClassName?: string;
    /** Panel behind the image, e.g. "bg-background" for a cream card. */
    imageCardClassName?: string;
    /** Panel behind the copy, for the tinted-card variant. */
    contentCardClassName?: string;
    /** Copy alignment inside its column. Default "left". */
    textAlign?: "left" | "center";
    /** Uppercase, wide-tracked heading as on LSA's current pages. */
    headingUppercase?: boolean;
    /** Object-fit for the image. Default "cover"; "contain" for diagrams. */
    imageFit?: "cover" | "contain";
    /** Aspect ratio of the image frame. Default "4/3". */
    imageAspect?: string;
    className?: string;
  };
};

/** A checklist of selling points. */
export type ProductBenefitsSectionV1 = {
  type: "benefits";
  enabled?: boolean;
  heading?: string;
  items: string[];
  layout?: { className?: string };
};

/**
 * Construction breakdown, rendered from the product's `layers` spec
 * group. Carries only presentation — the layers themselves are specs.
 */
export type ProductLayersSectionV1 = {
  type: "layers";
  enabled?: boolean;
  eyebrow?: string;
  heading?: string;
  description?: string;
  image?: { src: string; alt?: string };
  layout?: { className?: string };
};

/**
 * Size table, rendered from the product's `dimensions` spec group.
 */
export type ProductSizeGuideSectionV1 = {
  type: "sizeGuide";
  enabled?: boolean;
  heading?: string;
  description?: string;
  layout?: { className?: string };
};

/**
 * The product's specifications, one tab per spec group.
 *
 * Carries no content — the rows come from the product's own specs, so a
 * merchant editing them in the admin changes this section without
 * touching config. Renders nothing for a product with no specs.
 */
export type ProductSpecsSectionV1 = {
  type: "specs";
  enabled?: boolean;
  heading?: string;
  description?: string;
  layout?: { className?: string };
};

/** Questions and answers, in the same accordion as the spec groups. */
export type ProductFaqSectionV1 = {
  type: "faq";
  enabled?: boolean;
  heading?: string;
  items: { question: string; answer: string }[];
  /**
   * Optional image beside the questions. With one the section becomes a
   * two-column grid, which stops a long FAQ reading as a wall of text
   * at the bottom of the page.
   */
  image?: { src: string; alt?: string };
  layout?: {
    /** Which side the image sits on. Default "left". */
    imageSide?: "left" | "right";
    className?: string;
  };
};

export type ProductSectionV1 =
  | ProductIntroSectionV1
  | ProductSpecsSectionV1
  | ProductBenefitsSectionV1
  | ProductLayersSectionV1
  | ProductSizeGuideSectionV1
  | ProductFaqSectionV1;

export type ProductSectionType = ProductSectionV1["type"];
