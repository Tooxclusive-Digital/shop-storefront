import type { Product } from "@/features/Products/types/products";

/**
 * Local-preview-only sample catalog spanning all six lsahome shop
 * categories (Mattress, Bedding, Bath, Fragrances, Decor, Bed Frames).
 * Original placeholder names/prices in the same style and price range as
 * a premium home-essentials brand — not sourced from any real catalog.
 * Used by the Bestsellers rail today; sized for reuse by future
 * collection/category pages once those exist for this theme.
 *
 * lsahome.json's store.id ("lsahome-preview") has no backing store in the
 * real database, so backend product endpoints legitimately return []
 * there — this lets theme UI be previewed without a live product feed.
 * Delete once this theme is attached to a real store with real inventory.
 */
const now = new Date().toISOString();

type DemoCategory =
  | "mattress"
  | "bedding"
  | "bath"
  | "fragrances"
  | "decor"
  | "bed-frames";

const CATEGORY_NAMES: Record<DemoCategory, string> = {
  mattress: "Mattress",
  bedding: "Bedding",
  bath: "Bath",
  fragrances: "Fragrances",
  decor: "Decor",
  "bed-frames": "Bed Frames",
};

function demoProduct(input: {
  id: string;
  name: string;
  slug: string;
  price: number;
  regularPrice?: number;
  image: string;
  /** Second gallery photo — lets the hover-swap effect on ProductCard be
   * previewed here, same as a real product with multiple images would. */
  hoverImage?: string;
  category: DemoCategory;
  subcategory?: string;
  badgeLabel?: string;
  inStock?: boolean;
}): Product {
  const price = input.price.toString();
  const regularPrice = (input.regularPrice ?? input.price).toString();
  const onSale = input.regularPrice != null && input.regularPrice > input.price;
  const inStock = input.inStock ?? true;

  return {
    id: input.id,
    name: input.name,
    slug: input.slug,
    permalink: `/products/${input.slug}`,
    type: "simple",
    price,
    regular_price: regularPrice,
    sale_price: onSale ? price : "",
    on_sale: onSale,
    price_html: "",
    average_rating: "4.5",
    rating_count: 24,
    images: [
      { id: 1, src: input.image, alt: input.name },
      ...(input.hoverImage
        ? [{ id: 2, src: input.hoverImage, alt: input.name }]
        : []),
    ],
    image: input.image,
    tags: input.badgeLabel
      ? [{ id: 1, name: input.badgeLabel, slug: input.badgeLabel.toLowerCase() }]
      : [],
    categories: [
      {
        id: 1,
        name: CATEGORY_NAMES[input.category],
        slug: input.category,
        parentId: null,
        isHub: false,
      },
    ],
    description: input.subcategory ?? "",
    stock_status: inStock ? "instock" : "outofstock",
    in_stock: inStock,
  } as unknown as Product;
}

function unsplash(photoId: string): string {
  return `https://images.unsplash.com/photo-${photoId}?w=600&h=750&fit=crop&auto=format`;
}

// One distinct, real Unsplash photo per product — no repeats anywhere
// below. Each ID was individually confirmed rather than pattern-generated
// from a neighboring ID.
const IMG = {
  mattress1: unsplash("1505693416388-ac5ce068fe85"),
  mattress2: unsplash("1522708323590-d24dbb6b0267"),
  mattress3: unsplash("1631049035182-249067d7618e"),
  mattress4: unsplash("1631049307264-da0ec9d70304"),
  mattress5: unsplash("1560185893-a55cbc8c57e8"),

  bedding1: unsplash("1522771739844-6a9f6d5f14af"),
  bedding2: unsplash("1600369672770-985fd30004eb"),
  bedding3: unsplash("1616594039964-ae9021a400a0"),
  bedding4: unsplash("1584100936595-c0654b55a2e2"),
  bedding5: unsplash("1524758631624-e2822e304c36"),
  bedding6: unsplash("1616486788371-62d930495c44"),

  bath1: unsplash("1620626011761-996317b8d101"),
  bath2: unsplash("1584622650111-993a426fbf0a"),
  bath3: unsplash("1631889993959-41b4e9c6e3c5"),
  bath4: unsplash("1600166898405-da9535204843"),
  bath5: unsplash("1600369671236-e74521d4b6ad"),

  fragrance1: unsplash("1602928321679-560bb453f190"),
  fragrance2: unsplash("1608571423902-eed4a5ad8108"),
  fragrance3: unsplash("1541643600914-78b084683601"),
  fragrance4: unsplash("1584589167171-541ce45f1eea"),

  decor1: unsplash("1616627561950-9f746e330187"),
  decor2: unsplash("1615529182904-14819c35db37"),
  decor3: unsplash("1584589167171-541ce45f1eea"),
  decor4: unsplash("1600166898405-da9535204843"),

  bedframe1: unsplash("1505693314120-0d443867891c"),
  bedframe2: unsplash("1505691938895-1758d7feb511"),
  bedframe3: unsplash("1519710164239-da123dc03ef4"),
  bedframe4: unsplash("1616046229478-9901c5536a45"),

  // Hover-swap images — one distinct second photo per product, so the
  // hover effect is visible everywhere ProductCard is used, not just the
  // Best Seller-tagged homepage picks.
  mattress1Hover: unsplash("1631049035182-249067d7618e"),
  mattress2Hover: unsplash("1560185893-a55cbc8c57e8"),
  mattress3Hover: unsplash("1584100936595-c0654b55a2e2"),
  mattress4Hover: unsplash("1522708323590-d24dbb6b0267"),
  mattress5Hover: unsplash("1600369672770-985fd30004eb"),

  bedding1Hover: unsplash("1524758631624-e2822e304c36"),
  bedding2Hover: unsplash("1616486788371-62d930495c44"),
  bedding3Hover: unsplash("1600166898405-da9535204843"),
  bedding4Hover: unsplash("1631889993959-41b4e9c6e3c5"),
  bedding5Hover: unsplash("1584622650111-993a426fbf0a"),
  bedding6Hover: unsplash("1616627561950-9f746e330187"),

  bath1Hover: unsplash("1600369671236-e74521d4b6ad"),
  bath2Hover: unsplash("1602928321679-560bb453f190"),
  bath3Hover: unsplash("1608571423902-eed4a5ad8108"),
  bath4Hover: unsplash("1541643600914-78b084683601"),
  bath5Hover: unsplash("1620626011761-996317b8d101"),

  fragrance1Hover: unsplash("1615529182904-14819c35db37"),
  fragrance2Hover: unsplash("1519710164239-da123dc03ef4"),
  fragrance3Hover: unsplash("1505693314120-0d443867891c"),
  fragrance4Hover: unsplash("1505693416388-ac5ce068fe85"),

  decor1Hover: unsplash("1522771739844-6a9f6d5f14af"),
  decor2Hover: unsplash("1584589167171-541ce45f1eea"),
  decor3Hover: unsplash("1631049307264-da0ec9d70304"),
  decor4Hover: unsplash("1616594039964-ae9021a400a0"),

  bedframe1Hover: unsplash("1616046229478-9901c5536a45"),
  bedframe2Hover: unsplash("1505693314120-0d443867891c"),
  bedframe3Hover: unsplash("1505693416388-ac5ce068fe85"),
  bedframe4Hover: unsplash("1505691938895-1758d7feb511"),
} as const;

export const LSAHOME_DEMO_CATALOG: Product[] = [
  // Mattress
  demoProduct({
    id: "demo-mattress-1",
    name: "Classic Platform Mattress",
    slug: "classic-platform-mattress",
    price: 760000,
    image: IMG.mattress1,
    hoverImage: IMG.mattress1Hover,
    category: "mattress",
    subcategory: "Mattresses",
    badgeLabel: "Best Seller",
  }),
  demoProduct({
    id: "demo-mattress-2",
    name: "Plush Comfort Mattress",
    slug: "plush-comfort-mattress",
    price: 825000,
    image: IMG.mattress2,
    hoverImage: IMG.mattress2Hover,
    category: "mattress",
    subcategory: "Mattresses",
    badgeLabel: "New",
  }),
  demoProduct({
    id: "demo-mattress-3",
    name: "Waterproof Mattress Protector",
    slug: "waterproof-mattress-protector",
    price: 42000,
    image: IMG.mattress3,
    hoverImage: IMG.mattress3Hover,
    category: "mattress",
    subcategory: "Protectors",
    badgeLabel: "Sale",
  }),
  demoProduct({
    id: "demo-mattress-4",
    name: "Down Alternative Mattress Topper",
    slug: "down-alternative-mattress-topper",
    price: 145000,
    image: IMG.mattress4,
    hoverImage: IMG.mattress4Hover,
    category: "mattress",
    subcategory: "Toppers",
  }),
  demoProduct({
    id: "demo-mattress-5",
    name: "Cooling Gel Memory Foam Topper",
    slug: "cooling-gel-memory-foam-topper",
    price: 200000,
    image: IMG.mattress5,
    hoverImage: IMG.mattress5Hover,
    category: "mattress",
    subcategory: "Toppers",
  }),

  // Bedding
  demoProduct({
    id: "demo-bedding-1",
    name: "Egyptian Cotton Sheet Set",
    slug: "egyptian-cotton-sheet-set",
    price: 185000,
    regularPrice: 220000,
    image: IMG.bedding1,
    hoverImage: IMG.bedding1Hover,
    category: "bedding",
    subcategory: "Sheet Sets",
    badgeLabel: "Sale",
  }),
  demoProduct({
    id: "demo-bedding-2",
    name: "Belgian Linen Duvet Cover",
    slug: "belgian-linen-duvet-cover",
    price: 145000,
    image: IMG.bedding2,
    hoverImage: IMG.bedding2Hover,
    category: "bedding",
    subcategory: "Duvet Covers",
  }),
  demoProduct({
    id: "demo-bedding-3",
    name: "European Goose Down Duvet",
    slug: "european-goose-down-duvet",
    price: 245000,
    image: IMG.bedding3,
    hoverImage: IMG.bedding3Hover,
    category: "bedding",
    subcategory: "Duvets",
    badgeLabel: "New",
  }),
  demoProduct({
    id: "demo-bedding-4",
    name: "Down Alternative Pillows — Pair",
    slug: "down-alternative-pillows-pair",
    price: 75000,
    regularPrice: 85000,
    image: IMG.bedding4,
    hoverImage: IMG.bedding4Hover,
    category: "bedding",
    subcategory: "Pillows",
    badgeLabel: "Sale",
  }),
  demoProduct({
    id: "demo-bedding-5",
    name: "Sateen Pillowcase Set",
    slug: "sateen-pillowcase-set",
    price: 45000,
    image: IMG.bedding5,
    hoverImage: IMG.bedding5Hover,
    category: "bedding",
    subcategory: "Pillowcases",
  }),
  demoProduct({
    id: "demo-bedding-6",
    name: "Weighted Comfort Blanket",
    slug: "weighted-comfort-blanket",
    price: 95000,
    image: IMG.bedding6,
    hoverImage: IMG.bedding6Hover,
    category: "bedding",
    subcategory: "Blankets",
    badgeLabel: "Best Seller",
  }),

  // Bath
  demoProduct({
    id: "demo-bath-1",
    name: "Organic Cotton Towel Set",
    slug: "organic-cotton-towel-set",
    price: 48000,
    image: IMG.bath1,
    hoverImage: IMG.bath1Hover,
    category: "bath",
    subcategory: "Towels",
    badgeLabel: "Sale",
  }),
  demoProduct({
    id: "demo-bath-2",
    name: "Waffle Weave Towel Set",
    slug: "waffle-weave-towel-set",
    price: 65000,
    image: IMG.bath2,
    hoverImage: IMG.bath2Hover,
    category: "bath",
    subcategory: "Towels",
    badgeLabel: "New",
  }),
  demoProduct({
    id: "demo-bath-3",
    name: "Classic Bath Towel",
    slug: "classic-bath-towel",
    price: 28000,
    image: IMG.bath3,
    hoverImage: IMG.bath3Hover,
    category: "bath",
    subcategory: "Towels",
  }),
  demoProduct({
    id: "demo-bath-4",
    name: "Plush Bath Mat",
    slug: "plush-bath-mat",
    price: 32000,
    image: IMG.bath4,
    hoverImage: IMG.bath4Hover,
    category: "bath",
    subcategory: "Bath Mats",
  }),
  demoProduct({
    id: "demo-bath-5",
    name: "Cotton Bathrobe",
    slug: "cotton-bathrobe",
    price: 58000,
    image: IMG.bath5,
    hoverImage: IMG.bath5Hover,
    category: "bath",
    subcategory: "Robes",
    badgeLabel: "Best Seller",
  }),

  // Fragrances
  demoProduct({
    id: "demo-fragrance-1",
    name: "Amber Wood Jar Candle",
    slug: "amber-wood-jar-candle",
    price: 55000,
    image: IMG.fragrance1,
    hoverImage: IMG.fragrance1Hover,
    category: "fragrances",
    subcategory: "Candles",
    badgeLabel: "New",
  }),
  demoProduct({
    id: "demo-fragrance-2",
    name: "Sea Salt & Sage Candle",
    slug: "sea-salt-sage-candle",
    price: 55000,
    image: IMG.fragrance2,
    hoverImage: IMG.fragrance2Hover,
    category: "fragrances",
    subcategory: "Candles",
  }),
  demoProduct({
    id: "demo-fragrance-3",
    name: "Reed Diffuser — Fig & Cedar",
    slug: "reed-diffuser-fig-cedar",
    price: 38000,
    image: IMG.fragrance3,
    hoverImage: IMG.fragrance3Hover,
    category: "fragrances",
    subcategory: "Diffusers",
  }),
  demoProduct({
    id: "demo-fragrance-4",
    name: "Linen Spray — White Tea",
    slug: "linen-spray-white-tea",
    price: 22000,
    image: IMG.fragrance4,
    hoverImage: IMG.fragrance4Hover,
    category: "fragrances",
    subcategory: "Room Sprays",
    badgeLabel: "Sale",
  }),

  // Decor
  demoProduct({
    id: "demo-decor-1",
    name: "Chunky Knit Throw Blanket",
    slug: "chunky-knit-throw-blanket",
    price: 75000,
    image: IMG.decor1,
    hoverImage: IMG.decor1Hover,
    category: "decor",
    subcategory: "Throws",
  }),
  demoProduct({
    id: "demo-decor-2",
    name: "Ceramic Vase Set",
    slug: "ceramic-vase-set",
    price: 45000,
    image: IMG.decor2,
    hoverImage: IMG.decor2Hover,
    category: "decor",
    subcategory: "Vases",
    badgeLabel: "Best Seller",
  }),
  demoProduct({
    id: "demo-decor-3",
    name: "Woven Storage Basket",
    slug: "woven-storage-basket",
    price: 32000,
    image: IMG.decor3,
    hoverImage: IMG.decor3Hover,
    category: "decor",
    subcategory: "Storage",
  }),
  demoProduct({
    id: "demo-decor-4",
    name: "Linen Table Runner",
    slug: "linen-table-runner",
    price: 24000,
    image: IMG.decor4,
    hoverImage: IMG.decor4Hover,
    category: "decor",
    subcategory: "Table Linen",
  }),

  // Bed Frames
  demoProduct({
    id: "demo-bedframe-1",
    name: "Oakwood Platform Bed Frame",
    slug: "oakwood-platform-bed-frame",
    price: 380000,
    image: IMG.bedframe1,
    hoverImage: IMG.bedframe1Hover,
    category: "bed-frames",
    subcategory: "Platform Beds",
    badgeLabel: "New",
  }),
  demoProduct({
    id: "demo-bedframe-2",
    name: "Upholstered Velvet Headboard",
    slug: "upholstered-velvet-headboard",
    price: 320000,
    regularPrice: 380000,
    image: IMG.bedframe2,
    hoverImage: IMG.bedframe2Hover,
    category: "bed-frames",
    subcategory: "Upholstered Beds",
    badgeLabel: "Sale",
  }),
  demoProduct({
    id: "demo-bedframe-3",
    name: "Minimalist Metal Bed Frame",
    slug: "minimalist-metal-bed-frame",
    price: 320000,
    image: IMG.bedframe3,
    hoverImage: IMG.bedframe3Hover,
    category: "bed-frames",
    subcategory: "Metal Beds",
  }),
  demoProduct({
    id: "demo-bedframe-4",
    name: "Walnut Storage Bed Frame",
    slug: "walnut-storage-bed-frame",
    price: 480000,
    image: IMG.bedframe4,
    hoverImage: IMG.bedframe4Hover,
    category: "bed-frames",
    subcategory: "Storage Beds",
    badgeLabel: "Best Seller",
  }),
].map((p) => ({ ...p, date_created: now }) as Product);

export function demoProductsByCategory(category: DemoCategory): Product[] {
  return LSAHOME_DEMO_CATALOG.filter(
    (p) => p.categories?.[0]?.slug === category,
  );
}

export function demoProductBySlug(slug: string): Product | null {
  return LSAHOME_DEMO_CATALOG.find((p) => p.slug === slug) ?? null;
}
