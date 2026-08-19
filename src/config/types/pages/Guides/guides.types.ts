/**
 * Config for the guides hub and its templated entries.
 *
 * Two tiers on purpose. A guide with `sections` is rendered by the shared
 * template at /guides/[slug] — that covers the long tail (size charts,
 * care instructions, fabric notes), which are mostly tables and prose.
 * A guide with `href` instead is a bespoke page that owns its own route
 * and design (monogram); the hub only links to it.
 *
 * Adding a new templated guide means adding one config entry — no new
 * route, component, or deploy-time wiring.
 */

export type GuideTableV1 = {
  caption?: string;
  /** Column headers; the first column is treated as the row label. */
  headers: string[];
  rows: string[][];
  /** Shown beneath the table, e.g. a tolerance note. */
  footnote?: string;
};

export type GuideSectionV1 = {
  id: string;
  heading: string;
  /** Plain paragraphs. Rendered above any table. */
  body?: string[];
  table?: GuideTableV1;
  /** Short labelled points, e.g. care symbols. */
  bullets?: string[];
};

export type GuideEntryV1 = {
  slug: string;
  title: string;
  /** One line, shown on the hub card and as the page's lede. */
  summary: string;
  /** Grouping label on the hub, e.g. "Sizing", "Care". */
  category?: string;
  image?: { src: string; alt?: string };

  /** Present for templated guides — rendered by /guides/[slug]. */
  sections?: GuideSectionV1[];

  /**
   * Old Shopify URLs that used to serve this guide.
   *
   * Documentation only — the app does not redirect. Redirects are handled
   * at the edge in Cloudflare, so this is the source list to build those
   * rules from, kept beside the guide it belongs to rather than in a
   * separate note that drifts.
   *
   * Paths only, leading slash included, e.g.
   * "/pages/size-guide-for-nigerian-mattresses".
   */
  legacyPaths?: string[];

  /**
   * Which PDPs offer this guide in a modal. Matched case-insensitively
   * against the product's category names and then its own name, so a
   * guide can target a whole category ("mattress") or a specific line.
   * Unset means the guide is browse-only and never surfaces on a PDP.
   */
  appliesTo?: string[];

  /**
   * Tokens that veto a match even when `appliesTo` hits. Needed where a
   * broad noun spans unrelated products: "Decorative Pillows" are
   * cushions sized by look, not the bed pillows the pillow chart covers.
   * Matched the same way as `appliesTo`.
   */
  excludes?: string[];

  /**
   * Marks this guide as the catch-all for products no other guide claims.
   * A shopper on any product should be able to reach a size chart, so the
   * combined guide takes anything unmatched rather than showing nothing.
   * Only consulted after every `appliesTo` guide has failed to match.
   */
  isFallback?: boolean;

  /**
   * Present for bespoke guides that own their own route (monogram).
   * Mutually exclusive with `sections`: when set, the hub links out
   * rather than rendering the templated page.
   */
  href?: string;

  seo?: { title?: string; description?: string };
};

export type GuidesPageConfigV1 = {
  version?: number;
  seo?: { title?: string; description?: string };
  hero?: {
    eyebrow?: string;
    heading: string;
    description?: string;
    image?: { src: string; alt?: string };
    overlayClassName?: string;
  };
  entries: GuideEntryV1[];
};
