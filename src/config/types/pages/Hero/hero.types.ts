/** Hero heading size, set in the customiser. Unset keeps the hero's own. */
export type HeroHeadingSize = "sm" | "md" | "lg" | "xl";
/** Hero description size, set in the customiser. Unset keeps the hero's own. */
export type HeroTextSize = "sm" | "md" | "lg";
/** Hero button: solid (default), solid with an arrow, or outline with no fill. */
export type HeroCtaStyle = "solid" | "arrow" | "outline";
/** Where the hero's text sits over the photo, set in the customiser. */
export type HeroAlign = "left" | "center" | "right";

/** Text sizes and button style, stored under hero.layout. */
type HeroAppearance = {
  headingSize?: HeroHeadingSize;
  textSize?: HeroTextSize;
  ctaStyle?: HeroCtaStyle;
};

type HeroBaseConfigV1 = {
  /**
   * Enables/disables the entire hero section.
   * Default: true (if omitted)
   */
  enabled?: boolean;
  /**
   * Balogun: what stands beside the words. Products are the picked ones, or
   * the shop's newest when none are. Unset, a hero that has photos shows
   * them.
   */
  band?: {
    show?: "products" | "photos";
    products?: { productSlug: string }[];
  };
};

export type HeroConfigV1 =
  | (HeroBaseConfigV1 & HeroOneConfigV1)
  | (HeroBaseConfigV1 & HeroTwoConfigV1)
  | (HeroBaseConfigV1 & HeroThreeConfigV1)
  | (HeroBaseConfigV1 & HeroFourConfigV1)
  | (HeroBaseConfigV1 & HeroFiveConfigV1);

export type HeroOneConfigV1 = {
  variant: "V1";
  video: {
    src: string;
    type?: string; // default "video/mp4"
    poster?: string;
  };
  overlay?: {
    className?: string; // e.g. "bg-black/40"
  };
  content: {
    heading: string;
    description?: string;
    cta?: { label: string; href: string };
  };
  layout?: HeroAppearance & {
    heightClass?: string; // default "h-[70vh] md:h-[85vh]"
    contentClassName?: string; // optional override
  };
};

export type HeroTwoConfigV1 = {
  variant: "V2";
  image: {
    src: string;
    alt?: string;
    /** Optional — shown instead of src on small screens. */
    mobileSrc?: string;
    mobileAlt?: string;
    /** Adire and Balogun: the product in the photo, by slug. */
    productSlug?: string;
  };
  overlay?: {
    className?: string; // e.g. "bg-black/30"
  };
  content: {
    eyebrow?: string; // optional h3
    heading: string; // h1
    description?: string;
    cta?: { label: string; href: string };
  };
  bottomStrip?: {
    enabled?: boolean; // default true
    text: string;
    className?: string; // default "bg-primary text-primary-foreground"
  };
  layout?: HeroAppearance & {
    heightClass?: string; // default "h-[70vh] md:h-[85vh]"
    align?: HeroAlign; // default "left"
    /** Clair de Lune's split hero: which side the photo sits. Default right. */
    imagePosition?: "left" | "right";
  };
};

export type HeroThreeConfigV1 = {
  variant: "V3";

  slides: {
    image: {
      src: string;
      alt?: string;
      /** Optional — shown instead of src on small screens. */
      mobileSrc?: string;
      mobileAlt?: string;
    };

    content?: {
      eyebrow?: string;
      heading?: string;
      description?: string;
      cta?: { label: string; href: string };
    };

    /** The product in this photo, by slug. Adire puts its name and price on
     * the photo; Balogun shows the product itself. */
    productSlug?: string;
  }[];

  overlay?: {
    className?: string;
  };

  /**
   * Fallback content (used if slide.content is missing fields)
   */
  content: {
    eyebrow?: string;
    heading: string;
    description?: string;
    cta?: { label: string; href: string };
  };

  autoplay?: {
    enabled?: boolean;
    intervalMs?: number;
  };

  bottomStrip?: {
    enabled?: boolean;
    text: string;
    className?: string;
  };

  layout?: HeroAppearance & {
    heightClass?: string;
    align?: HeroAlign;
    showArrows?: boolean;
    showDots?: boolean;
    /** "display" sets the heading in the theme's heading face at regular
     * weight, as written (booking themes). Default "bold": bold, title case. */
    headingStyle?: "bold" | "display";
    /** Clair de Lune's split hero: which side the photo sits. Default right. */
    imagePosition?: "left" | "right";
  };
};

export type HeroFourConfigV1 = {
  variant: "V4";

  /**
   * Full-bleed hero: one large background photo fills the section, with
   * content overlaid directly on top (right-aligned by default). Built
   * for bridal — a single strong editorial photo with text laid over it,
   * not a split panel layout.
   */

  image: {
    src: string;
    alt?: string;
    /** Optional — shown instead of src on small screens. */
    mobileSrc?: string;
    mobileAlt?: string;
    /**
     * Optional secondary accent image — small overlapping portrait,
     * e.g. a close-up detail shot layered over the main image.
     */
    accent?: {
      src: string;
      alt?: string;
    };
  };

  content: {
    eyebrow?: string; // e.g. "Luxury Bridal Makeup"
    heading: string; // e.g. "Your Most Beautiful Day Begins Here"
    description?: string;
    cta?: { label: string; href: string };
    /**
     * Small trust/credential line beneath the CTAs.
     * e.g. "Now booking 2025 & 2026 · London & Croydon"
     */
    tagline?: string;
  };

  /**
   * Optional decorative badge overlaid on the image.
   * e.g. a circular rotating text badge or award stamp.
   */
  badge?: {
    text: string; // e.g. "Award Winning · Bridal Specialist ·"
    subtext?: string; // e.g. "Est. 2014"
  };

  bottomStrip?: {
    enabled?: boolean;
    text: string;
    className?: string;
  };

  layout?: {
    heightClass?: string; // default "min-h-[85svh]"
    /** Which side the overlaid content sits on. Default: "right" */
    contentPosition?: "left" | "right";
    contentAlign?: "top" | "center" | "bottom"; // default "center"
    /**
     * Class applied to the gradient/tint overlay behind the text, for
     * legibility over the photo. Default: a dark gradient from the
     * content side.
     */
    overlayClassName?: string;
  };
};

export type HeroFiveContentV1 = {
  eyebrow?: string;
  heading: string;
  description?: string;
  cta?: { label: string; href: string };
};

/** One file of a hero video. `type` is worked out from .webm or .mp4. */
export type HeroVideoSourceV1 = { src: string; type?: string };

export type HeroFiveVideoV1 = {
  /** The same video in one or more formats, best first: the browser plays
   * the first it can (e.g. WebM, then MP4 for iPhones without WebM). */
  sources: HeroVideoSourceV1[];
  /** Used instead under 768px wide, e.g. a portrait cut. */
  mobileSources?: HeroVideoSourceV1[];
};

export type HeroFiveConfigV1 = {
  variant: "V5";

  /**
   * lsahome's hero: a full-bleed background with a bottom-weighted
   * gradient overlay and left-aligned content — eyebrow, one heading, one
   * paragraph, one CTA. Built for the lsahome theme; owns its own variant
   * rather than reusing HeroTwo's shape.
   *
   * Background can be a single static image (`image`) or a rotating
   * slideshow (`images`, 2+ entries, each with its own optional content
   * override) — `image`/`content` still work alone for backward
   * compatibility; when `images` is present it takes over, and each
   * slide falls back to the top-level `content` for any field it
   * doesn't override.
   *
   * Since hero text renders white, background images (whichever source)
   * should be dark or dark-toned enough for white text to stay legible
   * under the overlay — avoid bright/high-key photos.
   */

  image: {
    src: string;
    alt?: string;
  };

  /** 2+ images to rotate through as a slideshow background, each
   * optionally with its own content. When set, this takes over from the
   * single `image` field above. Images should be dark/moody enough for
   * white overlaid text to read clearly. */
  images?: {
    src: string;
    alt?: string;
    /** Optional — shown instead of src on small screens. */
    mobileSrc?: string;
    /** Optional muted background video for this slide, played over the
     * photo. The photo shows until the video starts, and stays when it
     * can't play (Low Power Mode, Data Saver, reduced motion), so make
     * `src` a still from the video. The slide stays up for the video's
     * length instead of `autoplay.intervalMs`. */
    video?: HeroFiveVideoV1;
    /** Where this slide's text sits on phones (under 768px). "bottom"
     * keeps it off the subject, e.g. a video's: a smaller heading and
     * the button only, at the foot of the slide. Default "center"; wider screens
     * always show it all, centred. */
    mobileContentPosition?: "center" | "bottom";
    /** Short name for this slide, shown under its segment in the
     * progress indicator (e.g. "Bedding"). Keep it to a word or two —
     * segments are narrow. Falls back to the slide's heading. */
    label?: string;
    /** Overrides top-level `content` for this slide only; unset fields
     * fall back to the top-level `content`. */
    content?: Partial<HeroFiveContentV1>;
  }[];

  overlay?: {
    className?: string; // e.g. "bg-gradient-to-b from-black/30 via-black/15 to-black/40"
  };

  content: HeroFiveContentV1;

  autoplay?: {
    enabled?: boolean; // default true when `images` has 2+ entries
    intervalMs?: number; // default 6000
  };

  layout?: {
    heightClass?: string; // default "h-[600px] md:h-[850px]"
    align?: "left" | "center"; // default "left"
    showDots?: boolean; // default true when `images` has 2+ entries
  };
};
