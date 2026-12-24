import type { Product } from "@/features/Products/types/products";
import { normOption } from "@/features/Products/lib/variant-options";
import { isProductInStock } from "@/shared/utils/product-stock";
import {
  colorSwatchMap,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import {
  hasEnough,
  isColor,
  toBedProduct,
  type BedProduct,
  type BedVariant,
} from "../../home/bed/bed-product";
import { BED_SIZES, sizeKey, type BedSize } from "../../home/bed/bed-sizes";
import { asCloth, FAMILIES, familiesOf } from "./colours";

export type Shade = {
  name: string;
  /** Null for a pattern, "Galaxy", which has no one colour to show. */
  hex: string | null;
  image: string | null;
  families: string[];
};

/** A product as its card and the filters need it. */
export type Item = {
  product: Product;
  bed: BedProduct;
  photo: string | null;
  shades: Shade[];
  /** The bed sizes it is made in, smallest first. Empty for the rest. */
  sizes: BedSize[];
  /** Whether its variants came with their prices. */
  priced: boolean;
};

/** Pillows are made in King as well, but that is a size of pillow. */
const PILLOW_SIZES = ["standard", "euro"];

export function toItem(product: Product): Item {
  const bed = toBedProduct(product);
  const names = new Map<string, Shade>();
  for (const v of bed.variants) {
    if (!v.color) continue;
    const key = normOption(v.color);
    const had = names.get(key);
    if (had) {
      had.image ??= v.image;
      continue;
    }
    const stored = bed.swatches[key];
    const known = resolveColorSwatch(v.color, stored);
    const families = familiesOf(v.color, stored);
    names.set(key, {
      name: v.color,
      hex:
        known !== colorSwatchMap.Default
          ? asCloth(known)
          : (FAMILIES.find((f) => f.key === families[0])?.hex ?? null),
      image: v.image,
      families,
    });
  }

  const made = new Set(bed.variants.map((v) => sizeKey(v.size)));
  return {
    product,
    bed,
    photo: bed.image,
    shades: [...names.values()],
    sizes: PILLOW_SIZES.some((s) => made.has(s))
      ? []
      : BED_SIZES.filter((s) => made.has(sizeKey(s.name))),
    priced: bed.variants.some((v) => v.price > 0),
  };
}

/** What the product itself is listed at, for one without its variants. */
export function listedPrice(product: Product) {
  const amount = (value?: string | null) => Number.parseFloat(value ?? "") || 0;
  const regular = amount(product.regular_price);
  const sale = product.on_sale ? amount(product.sale_price) : 0;
  const text = product.price_html?.replace(/<[^>]+>/g, "").trim() || null;
  return {
    price: sale || regular || amount(product.price),
    before: sale ? regular : 0,
    from: !!text?.includes("–"),
    text,
  };
}

export type Offer = {
  /** What fits the colour and the size picked. */
  variants: BedVariant[];
  /** The one to put in the bag, once nothing is left to choose. */
  only: BedVariant | null;
  low: number;
  high: number;
  notMade: boolean;
  soldOut: boolean;
};

export function offerOf(
  { product, bed }: Item,
  shade: Shade | null,
  /** As sizeKey() writes it. */
  size: string | null,
): Offer {
  // One that comes in a single version, or from a list that leaves the
  // variants out, goes by its own price and stock.
  if (!bed.variants.length) {
    const { price } = listedPrice(product);
    return {
      variants: [],
      only: null,
      low: price,
      high: price,
      notMade: false,
      soldOut: !isProductInStock(product),
    };
  }
  const variants = bed.variants.filter(
    (v) => isColor(v, shade?.name) && (!size || sizeKey(v.size) === size),
  );
  const prices = (variants.length ? variants : bed.variants)
    .map((v) => v.price)
    .filter((n) => n > 0);
  return {
    variants,
    only: variants.length === 1 ? variants[0] : null,
    low: prices.length ? Math.min(...prices) : 0,
    high: prices.length ? Math.max(...prices) : 0,
    notMade: !variants.length,
    soldOut:
      variants.length > 0 && !variants.some((v) => hasEnough(v, bed.moq)),
  };
}

/**
 * The photo for a colour. Without one of its own, the product's first
 * photo stands in, unless that shows another colour: then there is none.
 */
export function photoFor({ photo, shades }: Item, shade: Shade | null) {
  if (!shade) return photo ?? shades.find((s) => s.image)?.image ?? null;
  if (shade.image) return shade.image;
  return shades.some((s) => s.image === photo) ? null : photo;
}

/** The quick view starts on the first of every option, so this puts one
 *  variant's own there. */
export function startingOn(product: Product, variantId?: string): Product {
  const variant = product.variations?.find((v) => String(v.id) === variantId);
  if (!variant) return product;
  return {
    ...product,
    attributes: product.attributes?.map((a) => {
      const own = variant.attributes.find(
        (x) => normOption(x.name) === normOption(a.name),
      )?.option;
      const isOwn = (o: string) => normOption(o) === normOption(own);
      return {
        ...a,
        options: [
          ...a.options.filter(isOwn),
          ...a.options.filter((o) => !isOwn(o)),
        ],
      };
    }),
  };
}
