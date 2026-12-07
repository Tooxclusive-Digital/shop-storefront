/**
 * Copy for lsahome's Holiday Gift page (/pages/holiday-gift). The boxes
 * themselves (name, price, photo, stock) come live from the collection
 * below, so a price change or a new photo needs no code change. What the
 * catalogue can't say lives here: each box's one-line pitch, what's
 * inside, what it suits, and how it's packed. A box in the collection
 * with no entry here still shows, under "More gift sets", with its name,
 * price and photo only.
 */

export const HOLIDAY_GIFT_COLLECTION_SLUG = "christmas-gift-set";

/** The class the nav item's specialItems entry uses (see
 * workspace/scratch/lsahome-holiday-gift-hero-and-red.sql): Sale's red,
 * semibold. Kept here so Tailwind finds it in the source and builds it:
 * the nav config lives in the database, where the build never looks.
 * A colour here must sort after the nav link's own text-foreground and
 * text-primary to show (text-rose-* does; text-accent didn't). */
export const HOLIDAY_GIFT_NAV_CLASS = "font-semibold text-rose-600 hover:text-rose-700";

export type GiftInterest = "scent" | "bath" | "sleep";

export type GiftPackaging = "gift-box" | "luxus-small" | "luxus-medium" | "luxus-large";

export type GiftBoxCopy = {
  lede: string;
  contents: { item: string; note?: string }[];
  interests: GiftInterest[];
  packaging: GiftPackaging;
};

/** Keyed by product slug. */
export const GIFT_BOX_COPY: Record<string, GiftBoxCopy> = {
  "soak-box": {
    lede: "A plush robe and a matching towel set, for the long bath they've been putting off.",
    contents: [
      { item: "Bathrobe", note: "Flove or Elegante" },
      { item: "Cotton towel set", note: "Flove or Elegante" },
    ],
    interests: ["bath"],
    packaging: "gift-box",
  },
  "self-care-box": {
    lede: "Bath, hands and the room around them: an evening in, packed in one box.",
    contents: [
      { item: "Cotton towel set" },
      { item: "Bubble bath", note: "Charcoal Rose or Milk" },
      { item: "Hand wash", note: "You pick the scent" },
      { item: "Jar candle", note: "You pick the scent" },
      { item: "Reed diffuser", note: "You pick the scent" },
    ],
    interests: ["bath", "scent"],
    packaging: "gift-box",
  },
  "scent-box": {
    lede: "Two candles and two diffusers, so the whole house smells like the season.",
    contents: [
      { item: "2 Archipelago reed diffusers", note: "You pick the scents" },
      { item: "2 Archipelago jar candles", note: "You pick the scents" },
    ],
    interests: ["scent"],
    packaging: "gift-box",
  },
  "cozy-box": {
    lede: "The waffle robe, a Teatro diffuser and small luxuries for hands, home and car.",
    contents: [
      { item: "Honeycomb waffle bathrobe" },
      { item: "Bath towel" },
      { item: "Teatro reed diffuser, 500ml", note: "You pick the scent" },
      { item: "Jar candle", note: "You pick the scent" },
      { item: "Amahle Drift car fragrance" },
      { item: "Hand creme trio" },
    ],
    interests: ["bath", "scent"],
    packaging: "gift-box",
  },
  "comfort-box": {
    lede: "Robe, towels, slippers and scent, in a small Luxus trunk that stays on as storage.",
    contents: [
      { item: "Bathrobe", note: "Flove or Elegante" },
      { item: "Cotton towel set" },
      { item: "Reed diffuser and jar candle", note: "You pick the scents" },
      { item: "Amahle Drift car fragrance" },
      { item: "Comfy slippers" },
    ],
    interests: ["bath", "scent"],
    packaging: "luxus-small",
  },
  "have-it-all-box": {
    lede: "Bamboo bedding, Deluxe towels, a throw and the scents to go with them.",
    contents: [
      { item: "Elan bamboo bedding set" },
      { item: "Honeycomb waffle bathrobe" },
      { item: "Deluxe bath, hand and face towels" },
      { item: "Throw blanket", note: "You pick the colour" },
      { item: "Teatro diffuser and jar candle" },
      { item: "Amahle Drift and comfy slippers" },
    ],
    interests: ["sleep", "bath", "scent"],
    packaging: "luxus-medium",
  },
  "ultimate-luxury-box": {
    lede: "Our finest bedding, the Amahle scent machine and the full Deluxe towel set. The whole bedroom, wrapped.",
    contents: [
      { item: "Grandeur luxury bedding set" },
      { item: "Amahle Still scent machine and 500ml oil" },
      { item: "Deluxe bath sheet, bath, hand and face towels" },
      { item: "Throw blanket and waffle bathrobe" },
      { item: "Jar candle and comfy slippers" },
    ],
    interests: ["sleep", "bath", "scent"],
    packaging: "luxus-large",
  },
};

/**
 * "Other gift items": under the boxes on this page, and on each box's
 * own page, in this order, as the store chose them (7 December 2026). Each is a
 * product by slug; one with a `colour` is just that colour (a design) of
 * the product, as a card of its own that opens on it. Name, price, photo
 * and stock come live. An item with no photo yet, or no longer on sale,
 * stays hidden until it has one.
 */
export const OTHER_GIFT_ITEMS: { slug: string; colour?: string }[] = [
  { slug: "mielas-bathrobe-set" },
  { slug: "vaperse-luxury-bathrobe-set", colour: "Ace Of Spades" },
  { slug: "vaperse-luxury-bathrobe-set", colour: "Flash" },
  { slug: "vaperse-luxury-bathrobe-set", colour: "Starlight" },
  { slug: "vaperse-luxury-bathrobe-set", colour: "Hearts" },
  { slug: "cosmito-towel-set" },
  { slug: "archipelago-cranberry-st-germaine-gift-set" },
  { slug: "amahle-still-scent-machine" },
];

export const PACKAGING_LABEL: Record<GiftPackaging, string> = {
  "gift-box": "In the red gift box",
  "luxus-small": "Small Luxus trunk · red, black or green",
  "luxus-medium": "Medium Luxus trunk · red, black or green",
  "luxus-large": "Large Luxus trunk · red, black or green",
};

export const GIFT_GROUPS = [
  {
    id: "gift-box",
    title: "The red box",
    note: "Packed in our red gift box, included in the price",
    packaging: ["gift-box"] as GiftPackaging[],
  },
  {
    id: "luxus",
    title: "The Luxus trunk",
    note: "Packed in a Luxus storage trunk they keep",
    packaging: ["luxus-small", "luxus-medium", "luxus-large"] as GiftPackaging[],
  },
];

export const BUDGETS = [
  { id: "all", label: "All", min: 0, max: Infinity },
  { id: "under-200", label: "Under ₦200k", min: 0, max: 200_000 },
  { id: "200-400", label: "₦200k–400k", min: 200_000, max: 400_000 },
  { id: "400-700", label: "₦400k–700k", min: 400_000, max: 700_000 },
  { id: "700-up", label: "₦700k+", min: 700_000, max: Infinity },
] as const;

export const INTERESTS = [
  { id: "all", label: "Anything" },
  { id: "scent", label: "Scent" },
  { id: "bath", label: "Bath" },
  { id: "sleep", label: "Sleep" },
] as const;

const CDN = "https://cdn.salescenta.com/companies/019bbc22-ee74-7bfa-a6af-0a801a3d2e24/products";

/** Photos from the Luxus trunk's and Ultimate Luxury box's galleries. If
 * those galleries are reshot, update these. */
export const HOLIDAY_GIFT_IMAGES = {
  heroDesktop: {
    src: `${CDN}/01a2412d-ee91-77d5-8ca2-ee3298d2dde1-luxus-gift-trunk-storage-box-3.webp`,
    alt: "Red Luxus gift trunks at the foot of a bed dressed for Christmas, beside the tree",
  },
  heroMobile: {
    src: `${CDN}/01a2412d-f0ba-7c3c-86df-b5faf6ff9adf-luxus-gift-trunk-storage-box-4.webp`,
    alt: "A red Luxus gift trunk at the foot of a bed dressed for Christmas",
  },
  trunks: [
    { colour: "Red", src: `${CDN}/01a2412d-ec48-7ac5-be0d-f0210d30a7e8-luxus-gift-trunk-storage-box-2.webp` },
    { colour: "Black", src: `${CDN}/01a2412d-f1e5-7330-bca2-41df3c7f746a-luxus-gift-trunk-storage-box-5.webp` },
    { colour: "Green", src: `${CDN}/01a2412d-f317-7584-bed0-a44b80729bdd-luxus-gift-trunk-storage-box-6.webp` },
  ],
  corporate: {
    src: `${CDN}/01a2412d-e399-7307-bcc7-911f146b81b0-ultimate-luxury-box-2.webp`,
    alt: "An open red Luxus trunk filled with towels, slippers and a candle",
  },
};

export const LUXUS_TRUNK_HREF = "/products/luxus-gift-trunk-storage-box";

export const HOLIDAY_GIFT_FAQ = [
  {
    q: "Can I choose the scents and colours?",
    a: "Yes. Each box's page asks for every choice: the scent of each candle and diffuser, the robe and towel colours, and the Luxus trunk's colour. Only what's in stock can be picked.",
  },
  {
    q: "When will it arrive?",
    a: "Order by 22 December for delivery before Christmas. You can also collect from any of our stores.",
  },
  {
    q: "Can I send boxes to several people?",
    a: "Place an order for each address. For a larger order, contact our team and we'll put together a quote.",
  },
];
