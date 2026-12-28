import { CtaConfig, ImageLink } from "../../image-types";

export type BulletItemV1 =
  | string
  | {
      text: string;
      icon?: string; // icon key, e.g. "check", "bolt", "factory"
    };

export type HomeSectionV1 =
  | TopCategoriesSectionV1
  | ShopCollectionSectionV1
  | ProductCategoryGridSectionV1
  | FeatureShowcaseSectionV1
  | BrandCarouselSectionV1
  | TestimonialsSectionV1
  | HappyCustomersSectionV1
  | FeaturedProductSectionV1
  | ProductTabsSectionV1
  | BrandCarouselSectionV1
  | LatestProductsSectionV1
  | OnSaleProductsSectionV1
  | BestSellersProductsSectionV1
  | CategoryShowcaseSectionV1
  | LocalGallerySectionV1
  | PricingCardsSectionV1
  | FeaturedServicesSectionV1
  | CategoryBrowserSectionV1
  | FabricBrowserSectionV1
  | ColorSwatchSectionV1
  | EditorialStorySectionV1
  | TrustPressSectionV1
  | FabricGuideTeaserSectionV1
  | BlogTeaserSectionV1
  | IntroSectionV1
  | ServicesMenuSectionV1
  | TeamSectionV1
  | WorkGallerySectionV1
  | VisitSectionV1
  | PoliciesSectionV1
  | GetTheLookSectionV1
  | ShopTheLookSectionV1
  | TextColumnsSectionV1
  | ShopByPriceSectionV1
  | BedSizeSectionV1
  | BedLayersSectionV1
  | BeddingSetsSectionV1
  | MattressPairSectionV1
  | TowelWallSectionV1
  | RoomTilesSectionV1
  | HomeStoresSectionV1;

/* ------------------------------------------------------------------ */
/* Booking themes (Suku and Asiko). The live data (services,          */
/* team, hours, address) comes from the backend; these only hold the */
/* words and images a merchant writes.                                */
/* ------------------------------------------------------------------ */

/** A short statement under the hero, with a line of facts below it. */
export type IntroSectionV1 = {
  type: "intro";
  enabled?: boolean;
  text: string;
  /** e.g. ["Book online, pay a small deposit"]. Opening hours and the
   * area are added from the booking profile when known. */
  facts?: string[];
};

/** The store's real services, grouped by category, as a price menu. */
export type ServicesMenuSectionV1 = {
  type: "servicesMenu";
  enabled?: boolean;
  title?: string;
  linkLabel?: string;
  linkHref?: string;
  /** Services shown per category on the homepage; the rest are on /services. */
  maxPerCategory?: number;
};

/** Staff from the booking profile. Hidden for a one-person business. */
export type TeamSectionV1 = {
  type: "team";
  enabled?: boolean;
  title?: string;
};

/** Portfolio photos the merchant uploads. */
export type WorkGallerySectionV1 = {
  type: "workGallery";
  enabled?: boolean;
  title?: string;
  linkLabel?: string; // e.g. "@ivorylanestudio"
  linkHref?: string;
  items?: { src: string; alt?: string }[];
};

/** Address, map and opening hours from the booking profile. */
export type VisitSectionV1 = {
  type: "visit";
  enabled?: boolean;
  title?: string;
  /** wa.me link for the "Message on WhatsApp" button. */
  whatsappUrl?: string;
  /** Overrides the map built from the address. */
  mapEmbedUrl?: string;
  /** The place itself; shown instead of the map on the homepage. */
  image?: { src?: string; alt?: string; is_sample?: boolean };
};

/** Deposit, changes and lateness, in brief, linking to the full terms. */
export type PoliciesSectionV1 = {
  type: "policies";
  enabled?: boolean;
  title?: string;
  linkLabel?: string;
  linkHref?: string;
  items?: { title: string; text: string }[];
};

/** A service and the products that go with it (Suku). Names, prices and stock
 * are the shop's own; this says which ones and why. */
export type GetTheLookSectionV1 = {
  type: "getTheLook";
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  /** Instead of the service's own photo. */
  image?: { src?: string; alt?: string };
  serviceSlug?: string;
  items?: {
    productSlug: string;
    /** What it does for the look, e.g. "A few drops, twice a week". */
    note?: string;
  }[];
  /** Borrowed from the theme's sample shop. */
  is_sample?: boolean;
};

export type TopCategoriesSectionV1 = {
  type: "topCategories";
  enabled?: boolean; // default true — hidden only when explicitly false

  title?: string;
  subtitle?: string;

  categories: [ImageLink, ImageLink, ImageLink, ImageLink, ImageLink]; // exactly 5
};

export type ShopCollectionSectionV1 = {
  type: "shopCollection";

  image: {
    src: string;
    alt?: string;
  };

  content: {
    title: string;
    description?: string;
    cta?: CtaConfig;
  };

  layout?: {
    imagePosition?: "left" | "right"; // default: left
    containerClassName?: string;
  };
};

export type ProductCategoryGridSectionV1 = {
  type: "productCategoryGrid";
  enabled?: boolean; // default true
  title?: string;
  subtitle?: string;
  items: ImageLink[];

  layout?: {
    columns?: 3;
    pattern?: Array<"short" | "tall" | "taller">;
    gapClassName?: string;
  };
};

export type FeatureShowcaseSectionV1 = {
  type: "featureShowcase";
  enabled?: boolean;

  image: {
    src: string;
    alt?: string;
  };

  overlay?: {
    className?: string; // e.g. "bg-black/40"
  };

  content: {
    title: string;
    subtitle?: string;
    bullets?: BulletItemV1[];
    paragraphs?: string[];
    cta?: CtaConfig;
  };

  layout?: {
    heightClass?: string;
    align?: "left" | "center";
    imagePosition?: "left" | "right";
  };

  background?: {
    className?: string; // e.g. "bg-muted", "bg-background", "bg-black text-white"
  };

  /** Adire and Balogun: a product to show beside the photo, by slug. */
  productSlug?: string;
};

/**
 * One photo with the products in it beside it (Adire and Balogun). Names, prices and
 * stock come from the products; this only says which ones, and where each
 * sits in the photo.
 */
export type ShopTheLookSectionV1 = {
  type: "shopTheLook";
  id?: string;
  enabled?: boolean;

  title?: string;
  subtitle?: string;

  /** `ratio` is the photo's width over its height. With it, dots are
   * placed on the photo itself, however a screen crops it. */
  image: { src: string; alt?: string; ratio?: number };

  items: {
    productSlug: string;
    /** A few words under the name, e.g. "Three colours". */
    note?: string;
    /** Where its dot sits, in percent from the left and top. No dot
     * without both. */
    x?: number;
    y?: number;
  }[];

  /** A bundle of the same products, by slug: the button sells that
   * instead, at its own price. */
  bundleSlug?: string;
};

/** Two to four short texts in a row: delivery, returns, visiting (Adire and
 * Balogun). */
export type TextColumnsSectionV1 = {
  type: "textColumns";
  enabled?: boolean;
  title?: string;
  items: { title: string; text: string; cta?: CtaConfig }[];
};

/** The shop's products in groups by price, one group at a time (Balogun). */
export type ShopByPriceSectionV1 = {
  type: "shopByPrice";
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  /** Where one group ends and the next starts, in the shop's currency:
   * 15000, 30000 and 60000 make four. Worked out from the shop's own
   * prices when empty. */
  steps?: number[];
  /** Products shown in each group. */
  limit?: number;
};

export type FeaturedProductSectionV1 = {
  type: "featuredProduct";
  enabled?: boolean; // default true

  title?: string;
  subtitle?: string;

  slug: string; // ✅ REQUIRED

  layout?: {
    imagePosition?: "left" | "right";
    sectionClassName?: string; // e.g. "w-[95%] mx-auto py-12"
  };
};

export type BrandCarouselSectionV1 = {
  type: "brandCarousel";

  title?: string;
  subtitle?: string;

  brands: {
    src: string;
    alt?: string;
    href?: string; // optional link to brand
  }[];

  carousel?: {
    autoplay?: boolean;
    intervalMs?: number;
    loop?: boolean;
    pauseOnHover?: boolean;
  };
};

export type TestimonialItemV1 = {
  name: string;
  quote: string;
  rating: 1 | 2 | 3 | 4 | 5;
  role?: string; // e.g. "Interior Designer", "Hotel Owner"
};

export type TestimonialsSectionV1 = {
  type: "testimonials";
  enabled?: boolean;
  /** Borrowed from the theme's sample shop. */
  is_sample?: boolean;

  title: string;
  subtitle?: string;

  items: TestimonialItemV1[];

  layout?: {
    columns?: 1 | 2 | 3; // default: 2
  };
};

// config/types/pages/home-sections.types.ts

export type PlatformRatingV1 = {
  label: string; // e.g. "Trustpilot"
  value: string; // e.g. "4.6 / 5"
  iconSrc?: string; // optional logo
};

export type TestimonialSlideV1 = {
  quote: string;
  name: string;
  role?: string;
  avatar: {
    src: string;
    alt?: string;
  };
};

export type HappyCustomersSectionV1 = {
  type: "happyCustomers";
  enabled?: boolean;

  title: string;
  subtitle?: string;

  platformRatings?: PlatformRatingV1[]; // row of rating badges
  slides: [
    TestimonialSlideV1,
    TestimonialSlideV1,
    TestimonialSlideV1,
    TestimonialSlideV1,
  ]; // exactly 4

  autoplay?: {
    enabled?: boolean; // default true
    intervalMs?: number; // default 6000
  };

  decorations?: {
    enabled?: boolean; // default true
  };
};

export type ProductTabsSectionV1 = {
  type: "productTabs";
  enabled?: boolean; // default true
  title?: string;
  subtitle?: string;
  tabs: {
    key: "latest" | "onSale" | "bestSellers";
    label: string;
    limit?: number;
    categoryId?: string;
    windowDays?: number; // default 30
  }[];
  layout?: {
    sectionClassName?: string; // e.g. "w-[95%] mx-auto py-8"
    tabsAlignment?: "left" | "center" | "right"; // default: right
  };
};

export type LatestProductsSectionV1 = {
  type: "latestProducts";
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  categoryId?: string;
  limit?: number;
  layout?: { sectionClassName?: string };
};

export type OnSaleProductsSectionV1 = {
  type: "onSaleProducts";
  enabled?: boolean;
  title?: string;
  subtitle?: string;
  limit?: number;
  layout?: { sectionClassName?: string };
};

export type BestSellersProductsSectionV1 = {
  type: "bestSellersProducts";
  enabled?: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  limit?: number;
  windowDays?: number;
  layout?: { sectionClassName?: string };
};

// A merchant-curated "Shop <Category>" block — unlike the algorithmic
// rails above, this shows whatever's in one specific category. A store can
// have several of these (one per featured category), each independently
// identified by `id` since `type` alone isn't unique across them.
export type CategoryShowcaseSectionV1 = {
  type: "categoryShowcase";
  id: string;
  enabled?: boolean;
  categoryId: string;
  categorySlug: string;
  title?: string;
  subtitle?: string;
  limit?: number;
  display?: "rail" | "grid"; // default: rail
  layout?: { sectionClassName?: string };
};

export type LocalGalleryItemV1 = {
  id: string;
  url: string;
  type: "image" | "video";
  caption?: string;
  instagramUrl?: string;
  poster?: string;
};

export type LocalGallerySectionV1 = {
  type: "localGallery";
  enabled?: boolean;

  title?: string;
  subtitle?: string;

  handle?: string; // social handle shown in the header, e.g. "emiliaduncanmakeup"

  ctaLabel?: string; // e.g. "View Full Gallery"
  ctaHref?: string; // e.g. "/gallery"

  maxItems?: number; // default 9

  layout?: {
    columns?: 3 | 4; // default 3
    gap?: string; // e.g. "4px", default "4px"
    aspectRatio?: string; // e.g. "1/1", default "1/1"
  };

  adminPath?: string; // e.g. "/admin/gallery"
  dataPath?: string; // e.g. "/api/gallery"

  seed?: LocalGalleryItemV1[]; // shown before any uploads exist
};

/**
 * Static, hand-authored service/pricing tiers with a starting price and
 * a feature checklist — informational only, not tied to real products
 * (no inventory, no checkout). For stores selling services (bridal
 * makeup packages, consultations, etc.) rather than physical goods.
 * `ctaHref`, if set, should point at wherever enquiries/bookings are
 * currently handled (e.g. the contact page) — there's no dedicated
 * booking pipeline yet.
 */
export type PricingTierV1 = {
  id: string;
  title: string; // e.g. "Facials"
  price: string; // e.g. "$30" — pre-formatted, currency-agnostic
  priceSuffix?: string; // e.g. "/Onwards"
  features: string[]; // e.g. ["Foundation", "Contouring", ...]
  /** Per-card CTA — overrides the section-level ctaLabel/ctaHref for
   * this tier only. */
  ctaLabel?: string;
  ctaHref?: string;
};

export type PricingCardsSectionV1 = {
  type: "pricingCards";
  enabled?: boolean;

  eyebrow?: string; // e.g. "Face & Eyes"
  title?: string; // e.g. "To Lips & Nails"
  subtitle?: string; // e.g. "Pricing is less than you think!"

  /** Fallback CTA used by any tier that doesn't set its own ctaLabel/ctaHref. */
  ctaLabel?: string;
  ctaHref?: string;

  tiers: PricingTierV1[];

  layout?: {
    columns?: 2 | 3 | 4; // default 4
  };
};

// Merchant-curated homepage teaser for real, DB-backed services — the
// intended replacement for PricingCardsSectionV1's hand-typed tiers on
// stores using the booking/services system. One section holds the whole
// pick list (unlike categoryShowcase's one-section-per-item), since this
// is a single "Services & Pricing" block showing several services
// together, not several independent shop-this-category rails.
// serviceSlug is denormalized (same precedent as categoryShowcase's
// categorySlug) so the storefront can link out without a lookup even if
// the resolved fetch fails for one item.
export type FeaturedServicePickV1 = {
  serviceId: string;
  serviceSlug: string;
};

export type FeaturedServicesSectionV1 = {
  type: "featuredServices";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  subtitle?: string;

  ctaLabel?: string;
  ctaHref?: string;

  services: FeaturedServicePickV1[];

  layout?: {
    columns?: 2 | 3 | 4; // default 4
  };
};

// ─────────────────────────────────────────────────────────────────────────
// lsahome theme sections — built for the lsahome (bed/bath/home essentials)
// reference port. Each type is owned by lsahome and rendered by its own
// component under src/themes/lsahome/home/blocks/ — no reuse of an
// existing section type or component, even where shapes are close (e.g.
// CategoryBrowserSectionV1 vs ProductCategoryGridSectionV1) by design.
// ─────────────────────────────────────────────────────────────────────────

export type CategoryBrowserItemV1 = {
  id: string;
  name: string;
  image: { src: string; alt?: string };
  href: string;
  /** Short line shown below the image — only rendered when
   * layout.cardStyle is "detail". */
  description?: string;
  /** Small pill badge overlaid bottom-left on the image — only rendered
   * when layout.cardStyle is "detail". E.g. a one-word mood/tag like
   * "Restful" or "Everyday". */
  badge?: string;
};

export type CategoryBrowserSectionV1 = {
  type: "categoryBrowserSection";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  /** Short line under the title — only rendered when
   * layout.headerAlign is "center". */
  subtitle?: string;
  ctaLabel?: string; // e.g. "Explore All"
  ctaHref?: string;

  /** Static fallback/preview tiles — ignored when `useLiveCategories` is
   * true and the backend returns at least one real category. */
  items: CategoryBrowserItemV1[];

  /** When true, fetch real storefront categories from the backend and
   * render those instead of `items` (falls back to `items` if the fetch
   * returns none). Used for the homepage's real "Shop by Category"
   * section; leave unset/false for fixed, non-category tile sets like
   * "Shop by Room". */
  useLiveCategories?: boolean;
  /** Max categories to fetch when `useLiveCategories` is true. Default 6. */
  liveCategoriesLimit?: number;
  /** Exact collections to show when `useLiveCategories` is true, by slug
   * and in this order, at any level. Replaces the default (top-level
   * collections that hold other collections) and `liveCategoriesLimit`.
   * Slugs that are hidden or don't exist are skipped. */
  liveCategorySlugs?: string[];

  layout?: {
    columns?: 2 | 3 | 6; // default 6
    /** Overrides the section's own max container width — default
     * "max-w-7xl". Pass a wider value to make all tiles read bigger while
     * keeping the same column count. */
    maxWidthClassName?: string;
    /** Background class applied to each tile behind its image — default
     * "bg-muted". Shows through as letterboxing/loading-state color, or
     * as a tint if the image has transparency. */
    tileBackgroundClassName?: string;
    /** Overrides the tile's aspect ratio — default "aspect-[3/4]". Pass
     * a shorter ratio (e.g. "aspect-[16/9]" or "aspect-square") when
     * reusing this section somewhere the tall default reads too big,
     * e.g. as a cross-sell strip at the bottom of a collection page. */
    aspectRatioClassName?: string;
    /** Overrides the section's own vertical padding — default
     * "py-14 md:py-20". Pass a tighter value when reusing this section
     * somewhere it directly follows another section that already has its
     * own bottom padding, e.g. as a cross-sell strip at the bottom of a
     * collection page. */
    paddingClassName?: string;
    /** On mobile, render as a horizontally-scrollable row (2 tiles
     * visible) with left/right arrow nav instead of a wrapping grid.
     * Desktop/tablet always uses the wrapping grid. Default false. */
    scrollableOnMobile?: boolean;

    /**
     * Tailwind classes for the tile's name label. Defaults to the
     * homepage's "text-lg md:text-xl"; a compact strip reusing this
     * section wants it smaller without shrinking the homepage too.
     */
    labelClassName?: string;

    /**
     * Tailwind classes for the section heading. Defaults to the
     * homepage's "text-2xl md:text-5xl", which is right for a
     * full-bleed section but outsizes the page's own h1 when this is
     * reused as a cross-sell strip.
     */
    headingClassName?: string;
    /** "left" (default): eyebrow/title on the left, CTA + scroll arrows
     * on the right, matching "Shop by Category". "center": eyebrow,
     * title, and subtitle all centered, no CTA row — matching the demo's
     * "Shop by Fabric" header treatment. */
    headerAlign?: "left" | "center";
    /** Raw CSS color (e.g. "oklch(0.966 0.004 56.4)", the isabelline tone
     * used on collection page headers) applied via inline style, matching
     * how that color is used elsewhere in this theme. Overrides the
     * default bg-background. */
    backgroundColor?: string;
    /** "overlay" (default): name + CTA caption dark-overlaid on the
     * image, matching "Shop by Category". "detail": image on top, then
     * name + item.description in a text block below it (card background
     * = tileBackgroundClassName) — matches the demo's "Shop by Fabric"
     * card structure. */
    cardStyle?: "overlay" | "detail";
  };
};

export type FabricCardV1 = {
  id: string;
  name: string; // e.g. "Egyptian Cotton"
  feel: string; // badge text, e.g. "Cool & Crisp"
  description: string; // truncated in the UI, not here
  image: { src: string; alt?: string };
  href: string;
};

export type FabricBrowserSectionV1 = {
  type: "fabricBrowserSection";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  subtitle?: string;

  items: FabricCardV1[];

  layout?: {
    columns?: 2 | 3 | 4; // default 4
  };
};

export type ColorSwatchItemV1 = {
  id: string;
  name: string;
  hex: string; // e.g. "#8A9A7E" — drives the swatch color
  /** Optional. Without one the tile renders as the flat colour, which
   *  reads truer than a stock photo that only approximates it. */
  image?: { src: string; alt?: string };
  href: string;
};

export type ColorSwatchSectionV1 = {
  type: "colorSwatchSection";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  subtitle?: string;

  items: ColorSwatchItemV1[];

  layout?: {
    columns?: 2 | 3 | 6; // default 6
  };
};

export type EditorialStorySectionV1 = {
  type: "editorialStorySection";
  enabled?: boolean;

  image: { src: string; alt?: string };

  overlay?: {
    className?: string; // e.g. "bg-black/30"
  };

  content: {
    eyebrow?: string;
    title: string;
    paragraph?: string;
    cta?: CtaConfig;
  };

  layout?: {
    heightClass?: string; // default "h-[500px] md:h-[700px]"
    align?: "left" | "center"; // default "left"
  };
};

export type TrustPressReviewItemV1 = {
  id: string;
  name: string;
  quote: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date?: string; // pre-formatted, e.g. "March 2026"
  verified?: boolean;
};

export type TrustPressLogoItemV1 = {
  id: string;
  label: string; // e.g. "VOGUE"
  caption?: string; // e.g. "Featured"
};

export type TrustPressSectionV1 = {
  type: "trustPressSection";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;
  subtitle?: string;

  reviews: TrustPressReviewItemV1[];

  press?: {
    logos: TrustPressLogoItemV1[];
    pullQuote?: string;
    pullQuoteAttribution?: string;
  };

  stat?: {
    ratingValue: string; // e.g. "4.9"
    reviewCountLabel: string; // e.g. "from 1,200+ reviews"
    caption?: string;
  };

  layout?: {
    columns?: 2 | 3; // reviews grid, default 3
  };
};

export type FabricGuideTeaserSectionV1 = {
  type: "fabricGuideTeaserSection";
  enabled?: boolean;

  image: { src: string; alt?: string };

  content: {
    eyebrow?: string;
    title: string;
    paragraph?: string;
    checklist?: string[];
    cta?: CtaConfig;
  };

  layout?: {
    imagePosition?: "left" | "right"; // default "left"
    backgroundClassName?: string; // e.g. "bg-primary text-primary-foreground"
  };
};

export type BlogTeaserItemV1 = {
  id: string;
  title: string;
  excerpt: string;
  category?: string;
  date?: string; // pre-formatted
  image: { src: string; alt?: string };
  href: string;
};

export type BlogTeaserSectionV1 = {
  type: "blogTeaserSection";
  enabled?: boolean;

  eyebrow?: string;
  title?: string;

  items: BlogTeaserItemV1[];

  ctaLabel?: string; // e.g. "View All"
  ctaHref?: string; // e.g. "/blog"

  layout?: {
    columns?: 2 | 3; // default 3
  };
};

// ─────────────────────────────────────────────────────────────────────────
// lsahome theme — the homepage that follows the size of the shopper's bed.
//
// These hold the words, the pictures and which products to show. Prices,
// sizes, colours and stock always come from the products themselves.
// "{size}" in a text becomes the size picked ("King").
// ─────────────────────────────────────────────────────────────────────────

export type HomePictureV1 = { src: string; alt?: string };

/** A colour of a product, by the name the product gives it. */
export type HomeColorV1 = {
  name: string;
  /** The dot's colour. The merchant's own swatch when left out. */
  hex?: string;
  /** This colour's picture. A layer without one is tinted from `hex`. */
  src?: string;
};

/** Pick a bed size: a bed that resizes beside a measuring tape. */
export type BedSizeSectionV1 = {
  type: "bedSizeSection";
  enabled?: boolean;
  title: string;
  text?: string;
  /** The bed from straight above; it is cropped to the size picked. */
  image: HomePictureV1;
  /** Goes to the layers below. */
  buttonLabel?: string;
  link?: { label: string; href: string };
};

export type BedLayerV1 = {
  id: string;
  /** The product's slug. */
  product: string;
  /** Instead of the product's own name. */
  name?: string;
  note?: string;
  /**
   * The layer on its own, cut out, all drawn from the same angle. `shift`
   * moves it up (minus) or down to meet its line, in % of its width.
   */
  image: HomePictureV1 & { shift?: number };
  /** The layer on a real bed. */
  photo: HomePictureV1;
  /** What the photo shows, where that isn't the colour picked: "in white". */
  photoNote?: string;
  colors?: HomeColorV1[];
  /**
   * What a bed takes, by bed size, where that isn't one of the same size:
   * two King pillows, or a Queen duvet for a Full bed.
   */
  fits?: Record<string, { size?: string; quantity?: number }>;
  /** Unticked to start with. */
  optional?: boolean;
};

/** The bed taken apart: tick the layers wanted, add them all at once. */
export type BedLayersSectionV1 = {
  type: "bedLayersSection";
  enabled?: boolean;
  title: string;
  text?: string;
  /** From the top of the bed down. */
  layers: BedLayerV1[];
  buttonLabel?: string;
  help?: { text?: string; label: string; href: string };
};

/** Bedding sets standing on a shelf, priced in the size picked. */
export type BeddingSetsSectionV1 = {
  type: "beddingSetsSection";
  enabled?: boolean;
  title: string;
  /** `collection` adds how many it holds: "See all 15". */
  link?: { label: string; href: string; collection?: string };
  sets: {
    product: string;
    name?: string;
    colors: (HomeColorV1 & { src: string })[];
  }[];
};

/** Two mattresses pulled apart, with what each layer does. */
export type MattressPairSectionV1 = {
  type: "mattressPairSection";
  enabled?: boolean;
  title: string;
  text?: string;
  mattresses: {
    product: string;
    name: string;
    image: HomePictureV1 & { width: number; height: number };
    /** How it feels, under the drawing of a ball resting on it. */
    feel: string;
    /** How far that ball sinks, from 0 (not at all) to 1. */
    sink?: number;
    text?: string;
    /** From the top down, with where each sits on the picture, in %. */
    layers: { name: string; text: string; x: number; y: number }[];
    linkLabel?: string;
  }[];
  quote?: { text: string; by: string };
};

/** Every colour of one towel, hung side by side. */
export type TowelWallSectionV1 = {
  type: "towelWallSection";
  enabled?: boolean;
  title: string;
  product: string;
  /** `towels` white towels side by side in one see-through picture. */
  image: HomePictureV1 & { towels: number };
  colors: HomeColorV1[];
  sizes: {
    /** The size as the product names it. */
    name: string;
    label: string;
    measure: string;
    /** In cm. Drawn to scale when both are given. */
    width?: number;
    height?: number;
  }[];
  /** "{colour}" becomes the colour picked. */
  buttonLabel?: string;
  photo?: HomePictureV1 & { caption?: string };
};

/** One large tile and four small ones, each a collection. */
export type RoomTilesSectionV1 = {
  type: "roomTilesSection";
  enabled?: boolean;
  title: string;
  tiles: {
    name: string;
    href: string;
    /** Shows how many products this collection (by slug) holds. */
    collection?: string;
    image: HomePictureV1;
    /** Shows the whole picture instead of filling the tile. */
    contain?: boolean;
  }[];
};

/** Who runs the shop and where to find it. */
export type HomeStoresSectionV1 = {
  type: "homeStoresSection";
  enabled?: boolean;
  title: string;
  text?: string;
  image: HomePictureV1;
  stores: {
    name: string;
    address: string;
    phone?: string;
    mapsHref?: string;
  }[];
  hours?: string;
};
