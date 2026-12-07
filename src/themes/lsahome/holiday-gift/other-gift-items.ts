import "server-only";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import type { Product, WooVariation } from "@/features/Products/types/products";
import { normOption } from "@/features/Products/lib/variant-options";
import { isProductInStock } from "@/shared/utils/product-stock";
import { getTheme } from "@/themes/registry";
import {
  HOLIDAY_GIFT_COLLECTION_SLUG,
  OTHER_GIFT_ITEMS,
} from "./holiday-gift-content";
import type { OtherGiftItem } from "./other-gift-items-section";

const variantInStock = (v: WooVariation) =>
  v.manage_stock
    ? Number(v.stock_quantity ?? 0) > 0
    : v.stock_status
      ? v.stock_status === "instock"
      : true;

/** One item's card: the whole product, or one colour of it. Null with no
 * photo to show, so the card waits until it has one. */
function toItem(product: Product, colour?: string): OtherGiftItem | null {
  if (!colour) {
    const image = product.images?.[0]?.src;
    if (!image) return null;
    return {
      key: product.slug,
      id: String(product.id),
      slug: product.slug,
      name: product.name,
      href: `/products/${product.slug}`,
      image,
      hoverImage: product.images?.[1]?.src ?? null,
      priceHtml: product.price_html || null,
      regularPrice: product.regular_price || null,
      salePrice: product.sale_price || null,
      onSale: !!product.on_sale,
      inStock: isProductInStock(product),
    };
  }

  // That colour's variants: its photo, its price, and a size in stock to
  // open on.
  const want = normOption(colour);
  const ofColour = (product.variations ?? []).filter((v) =>
    v.attributes?.some((a) => normOption(a.option) === want),
  );
  const image = ofColour
    .map((v) => v.image?.src || v.images?.[0]?.src)
    .find(Boolean);
  if (!image) return null;
  const variant = ofColour.find(variantInStock) ?? ofColour[0];
  return {
    key: `${product.slug}:${want}`,
    id: String(product.id),
    slug: product.slug,
    name: `${product.name} · ${colour}`,
    href: `/products/${product.slug}?variant=${variant.id}`,
    image,
    hoverImage: null,
    priceHtml: null,
    regularPrice: variant.regular_price || variant.price || null,
    salePrice: variant.on_sale ? variant.sale_price || null : null,
    onSale: !!variant.on_sale,
    inStock: ofColour.some(variantInStock),
  };
}

/** The "Other gift items" cards, in OTHER_GIFT_ITEMS order. A product no
 * longer on sale, or with no photo yet, is left out. */
export async function loadOtherGiftItems(): Promise<OtherGiftItem[]> {
  const slugs = [...new Set(OTHER_GIFT_ITEMS.map((i) => i.slug))];
  const products = new Map(
    await Promise.all(
      slugs.map(
        async (slug) =>
          [slug, await getProductBySlugWithVariations(slug)] as const,
      ),
    ),
  );
  return OTHER_GIFT_ITEMS.flatMap((i) => {
    const product = products.get(i.slug);
    const item = product ? toItem(product, i.colour) : null;
    return item ? [item] : [];
  });
}

/** A gift box on lsahome: a product in the Holiday Gift collection. */
export function isLsahomeGiftBox(
  product: Product,
  config: Parameters<typeof getTheme>[0],
): boolean {
  return (
    getTheme(config).key === "lsahome" &&
    (product.categories ?? []).some(
      (c) => c.slug === HOLIDAY_GIFT_COLLECTION_SLUG,
    )
  );
}
