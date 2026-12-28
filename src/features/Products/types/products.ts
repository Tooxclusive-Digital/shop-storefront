// src/types/products.ts

export type WooMetaData = {
  id: number;
  key: string;
  value: unknown;
};

export type WooCategory = {
  id: number;
  name: string;
  slug: string;
  parentId: string | null;
  isHub: boolean; // ✅ required now
};

/** One specification row, as the backend groups them. */
export type ProductSpecItem = {
  key: string;
  label: string;
  value: string;
  unit: string | null;
};

/**
 * Specs grouped for rendering. The group name decides layout —
 * "dimensions" a size table, "layers" an ordered list, anything else a
 * plain label/value table — so a product simply having specs is what
 * makes those blocks appear.
 */
export type ProductSpecGroup = {
  group: string | null;
  items: ProductSpecItem[];
};

export type WooAttribute = {
  id?: number;
  name: string;
  variation?: boolean;
  options: string[];
  /**
   * The merchant's palette hex per option value, where they have mapped
   * one. Additive to `options`, which stays a plain string[] for Woo
   * compatibility — only values backed by a palette colour appear here,
   * so an unconfigured product sends an empty array rather than nulls.
   */
  optionSwatches?: { value: string; hex: string }[];
  /**
   * The gallery to show when a value is selected — the five Navy shots,
   * the five Clay shots. Keyed by value string like optionSwatches, and
   * likewise additive: only values the merchant has tagged appear, so a
   * product with none sends nothing and the gallery behaves as before.
   */
  optionImages?: {
    value: string;
    images: { id: string; src: string; alt: string | null }[];
  }[];
};

export type WooVariation = {
  id: number;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  image?: { src: string; alt?: string };
  images?: { src: string; alt?: string }[];

  attributes: { id?: number; name: string; option: string }[];

  stock_status: "instock" | "outofstock" | "onbackorder";
  in_stock: boolean;
  manage_stock: boolean;
  stock_quantity: number | null;

  // ✅ needed for shipping calculation
  weight?: string | null;

  meta_data?: WooMetaData[];
};

// Raw Woo shape (what /products returns)
export type WooProductApi = {
  id: string;
  name: string;
  slug: string;
  permalink: string;

  type: "simple" | "variable" | string;

  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  moq?: number; // minimum order quantity

  price_html: string;

  average_rating: string;
  rating_count: number;
  /** Borrowed from the theme's sample shop, until the shop opens. */
  is_sample?: boolean;
  /** "Bought by 120+ customers": a rounded count, or null (Bought by plugin). */
  bought_by?: number | null;

  images: { id: number; src: string; alt: string }[];
  image: string;
  /** The product's one video: never in `images`, always the gallery's
   * last slide. */
  video?: { id: string; src: string; mimeType: string } | null;

  tags: { id: number; name: string; slug: string }[];

  categories: WooCategory[];
  attributes?: WooAttribute[];
  /** Grouped specifications; absent or empty for products with none. */
  specs?: ProductSpecGroup[];
  /**
   * The product's measurements drawn out, shown with its Dimensions
   * specs. Null or absent for products without one.
   */
  dimensions_image?: { src: string; alt: string } | null;

  description: string;
  short_description?: string;

  meta_data?: WooMetaData[];

  // note: IDs here in the raw API
  variations?: number[];

  // ✅ product-level stock info (used as fallback)
  stock_status?: "instock" | "outofstock" | "onbackorder";
  in_stock?: boolean;
  manage_stock?: boolean;
  stock_quantity?: number | null;

  // ✅ product-level weight (string in Woo)
  weight?: string | null;

  // ✅ present only when type === "bundle" — the products this bundle
  // is made of, so the storefront can show what's included.
  bundle_components?: {
    product_id: string;
    name: string;
    slug: string;
    quantity: number;
    image: { id: string; src: string; alt: string | null } | null;
  }[];
};

// ✅ App-wide product type used in components
export type Product = Omit<WooProductApi, "variations"> & {
  variations?: WooVariation[];
  /** When it was added. The category lists send it; older APIs do not. */
  date_created?: string | null;
};

// ✅ Props for gallery & other components
export interface ProductGalleryProps {
  product: Product;
}

// Props for the Quick View modal
export interface QuickViewDialogProps {
  open: boolean;
  product: Product | null; // base product to show
  onOpenChange: (open: boolean) => void;
}

// src/types/products.ts

/** An approved review, as the storefront API returns it (never the email). */
export type ProductReview = {
  id: number | string;
  product_id: string | null;
  service_id?: string | null;
  review: string; // the text content
  rating: number; // 1–5
  reviewer: string; // name
  date_created: string;
  /** Written from a review link sent after a real order or booking. */
  verified: boolean;
};

export type StorefrontProduct = {
  id: string;
  name: string;
  slug: string;
  price?: string;
  image?: string;
  images?: { src: string }[];
  onSale?: boolean;
};

export type ListProductsQuery = {
  search?: string;
  categoryId?: string;
  limit?: number;
  offset?: number;
  minPrice?: number;
  maxPrice?: number;
  colors?: string[];
  sizes?: string[];
  tags?: string[];
};

export type ProductCardSize = "compact" | "default" | "large";

// ✅ Premium bundle detail (GET .../products/storefront/:slug/bundle) —
// distinct from the lightweight `bundle_components` field on Product above.
export type BundleComponentDetail = {
  componentProductId: string;
  name: string;
  slug: string;
  image: { id: string; src: string; alt: string | null } | null;
  quantity: number;
  attributes: WooAttribute[];
  variations: WooVariation[];
};

export type BundleDetail = {
  id: string;
  name: string;
  slug: string;
  discountPercent: number;
  /** "fixed": one price for the set (fixedPrice), whatever is picked. */
  priceMode?: "discount" | "fixed";
  fixedPrice?: number | null;
  /** Options picked once for every item (e.g. Size). */
  sharedOptions?: { key: string; name: string }[];
  priceRange: { min: number; max: number };
  valueTotal: number;
  components: BundleComponentDetail[];
};
