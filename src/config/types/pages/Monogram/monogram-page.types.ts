import { PageSeoConfigV1 } from "../../seo-page.types";
import { ImageInline } from "../../image-types";

/**
 * lsahome's Monogram guide page — the persuasive front door to the
 * "Add a Monogram" option on eligible product pages (towels, robes,
 * pillowcases).
 *
 * ── Why so much of this is optional ────────────────────────────────────
 * The styles / threads / sizes / placements arrays and the lead-time and
 * returns strings describe what LSA can physically embroider and what it
 * will commit to commercially. None of that is ours to invent, so every
 * one of those fields ships EMPTY and each section renders only when its
 * data exists. A page with no styles configured shows an honest
 * "in development" panel rather than a picker full of plausible-looking
 * fiction.
 *
 * Fill these in from the merchant (see the monogram discovery session)
 * and the corresponding sections switch on with no code change.
 */

/** A named letterform group — browsing is by character, never by SKU. */
export type MonogramStyleFamilyV1 = {
  id: string;
  /** Mood/occasion grouping, e.g. "Classic", "Modern" — not a catalogue number. */
  name: string;
  description?: string;
  /**
   * How many letters this family is drawn around when set as initials.
   * Monogram letterforms are designed for a fixed count, so it belongs to
   * the style, not the form.
   */
  maxCharacters?: number;
  /**
   * Max characters when a full name is embroidered instead of initials.
   * A name is a different product from a monogram — longer, usually set on
   * one line — so it gets its own cap. Omit to disable name mode for this
   * style (an interlocking mark, for instance, only works with initials).
   */
  maxNameCharacters?: number;
  /**
   * A real stitch-out photographed on product. Preferred over a font
   * rendering, which misrepresents embroidery.
   */
  image?: ImageInline;
  /** Internal reference the workshop uses. Not shown to customers. */
  internalRef?: string;
  /**
   * Demo/preview only — a CSS font-family and optional letter-spacing used to
   * approximate the letterform when no stitch-out photograph exists yet.
   * A rendered font is NOT embroidery, so the showcase labels any preview
   * built this way as indicative. Drop these once real samples are shot.
   */
  previewFontFamily?: string;
  previewLetterSpacing?: string;
  previewItalic?: boolean;
};

/**
 * A spot on the showcase photograph where the monogram can sit.
 *
 * Coordinates are percentages of the image box, read off the actual product
 * photograph — a robe shot folded at an angle puts "left chest" nowhere near
 * where it would be on a robe worn or hung, so these are per-image and cannot
 * be reused across photography.
 */
export type MonogramShowcaseSpotV1 = {
  id: string;
  /** Customer-facing name, e.g. "Left chest". */
  name: string;
  /** Percentage across the image, from the left edge. */
  x: number;
  /** Percentage down the image, from the top edge. */
  y: number;
  /**
   * Rotation in degrees, to follow the weave/drape of the cloth at that spot.
   * A folded garment is rarely square to the camera.
   */
  rotate?: number;
  /** Per-spot size multiplier — a cuff mark is smaller than a chest one. */
  scale?: number;
  /** Short note shown under the preview. */
  hint?: string;
};

export type MonogramThreadV1 = {
  id: string;
  name: string;
  /** Swatch colour. Only for display — the workshop works from `name`. */
  hex: string;
  /** Pale threads need a border to stay visible on a white swatch. */
  needsBorder?: boolean;
};

export type MonogramSizeV1 = {
  id: string;
  name: string;
  /** Real measurement, e.g. "3 cm". */
  detail?: string;
};

/**
 * One worked example in the arrangement guide: which initial goes where,
 * for a given name shape (three initials, hyphenated surname, couples...).
 *
 * This is the part customers get wrong most often, so each case spells out
 * the positions explicitly rather than assuming the convention is known.
 */
export type MonogramArrangementCaseV1 = {
  id: string;
  /** e.g. "Three initials", "Single initial". */
  title: string;
  /**
   * Position-by-position breakdown, in reading order.
   * e.g. [{ position: "Left", meaning: "First initial" }, ...]
   */
  positions: { position: string; meaning: string }[];
  /** Any caveat for this case, e.g. an exception for one style. */
  note?: string;
  /** A real stitch-out demonstrating this arrangement. */
  image?: ImageInline;
  /** Style family this example is shown in, when known. */
  shownIn?: string;
  /**
   * Sample letters demonstrating this arrangement, e.g. "AKB" for
   * first/LAST/middle. Rendered when no stitch-out photograph exists.
   */
  sample?: string;
};

/** A group of arrangement cases for one kind of name. */
export type MonogramArrangementGroupV1 = {
  id: string;
  /** e.g. "Hyphenated last name", "Couples with different last names". */
  name: string;
  description?: string;
  cases: MonogramArrangementCaseV1[];
};

/**
 * One monogram option for a specific product — a size and where it sits.
 * Products often support several sizes at different positions, which is why
 * this is a list per product rather than a single value.
 */
export type MonogramPlacementOptionV1 = {
  /** Real measurement in LSA's own units, e.g. "5.5 cm". */
  size: string;
  /** Where it sits, e.g. "4 cm up from bottom edge, centered". */
  position: string;
};

/**
 * A product (optionally split by variant, e.g. King vs Standard) and the
 * placement/size options available on it.
 */
export type MonogramProductPlacementV1 = {
  id: string;
  /** e.g. "Bath towel", "Robe". */
  product: string;
  /** e.g. "King" — omit for products with no size split. */
  variant?: string;
  options: MonogramPlacementOptionV1[];
};

/** Placement is per product type — a towel hem is not a robe chest. */
export type MonogramPlacementV1 = {
  id: string;
  name: string;
  /** Which product family this placement applies to. */
  appliesTo: string;
  description?: string;
  image?: ImageInline;
};

export type MonogramPageConfigV1 = {
  version: 1;
  /** false takes the service off the store without deleting its content:
   *  /guides/monogram 404s and product pages drop the "Add a Monogram"
   *  prompt. Remove any footer or guides links to it separately. */
  enabled?: boolean;
  seo?: PageSeoConfigV1;

  hero?: {
    eyebrow?: string;
    heading: string;
    description?: string;
    image?: ImageInline;
    overlayClassName?: string;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
  };

  /**
   * The "see it in context" showcase. Renders only when `styles` has
   * entries AND a product image is supplied — the whole point is showing
   * real embroidery on a real LSA product.
   */
  showcase?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    /** The product the monogram is shown on. */
    product?: {
      name: string;
      href?: string;
      image: ImageInline;
    };
    styles?: MonogramStyleFamilyV1[];
    threads?: MonogramThreadV1[];
    sizes?: MonogramSizeV1[];
    /**
     * Where on the showcase photograph the monogram can be placed. Read off
     * that specific image, so they must be re-measured if the photo changes.
     */
    spots?: MonogramShowcaseSpotV1[];
    /** Shown while the real style library is still being photographed. */
    pendingNote?: string;
  };

  /** How LSA actually produces a monogram — real specifics, not adjectives. */
  craft?: {
    eyebrow?: string;
    heading?: string;
    body?: string;
    /** Concrete facts: technique, thread type, who stitches it, where. */
    facts?: { label: string; value: string }[];
    image?: ImageInline;
  };

  /** Which products can be monogrammed, and where on each. */
  eligibility?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    categories?: {
      name: string;
      href?: string;
      /** Placement options in plain words, when confirmed. */
      placements?: string[];
      image?: ImageInline;
    }[];
  };

  /**
   * How initials are arranged — the rules customers most often get wrong.
   * Grouped by name shape (individual, hyphenated, prepositions, couples).
   * Empty until the merchant confirms which conventions LSA follows.
   */
  arrangement?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    groups?: MonogramArrangementGroupV1[];
  };

  /**
   * Reference table of size and position per product. This is the detail a
   * customer checks before ordering, so it is a real table rather than
   * prose. Empty until LSA confirms its own measurements.
   */
  placementGuide?: {
    eyebrow?: string;
    heading?: string;
    subtitle?: string;
    /** Optional note about how measurements are taken. */
    note?: string;
    products?: MonogramProductPlacementV1[];
  };

  /**
   * Lead time and returns, stated on the page rather than deferred to
   * checkout. Deliberately plain strings so LSA's own wording is used —
   * omit entirely rather than approximating.
   */
  practicalities?: {
    eyebrow?: string;
    heading?: string;
    items?: { title: string; description: string }[];
  };

  /** Closing hand-off to the actual feature, or to an enquiry. */
  closing?: {
    heading?: string;
    description?: string;
    ctaLabel?: string;
    ctaHref?: string;
    /** Shown instead of the CTA while the PDP option isn't live yet. */
    enquiryInstead?: boolean;
  };
};
