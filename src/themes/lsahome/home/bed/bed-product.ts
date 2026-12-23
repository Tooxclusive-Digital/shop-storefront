import type { Product, WooVariation } from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionOf,
  pickableOptions,
} from "@/features/Products/lib/variant-options";

/** The part of a product these sections need, small enough to send whole. */
export type BedProduct = {
  slug: string;
  name: string;
  image: string | null;
  /** The fewest the shop sells at once. */
  moq: number;
  /** What the product calls its options, for the bag line. */
  sizeOption: string | null;
  colorOption: string | null;
  swatches: Record<string, string>;
  variants: BedVariant[];
};

export type BedVariant = {
  id: string;
  size: string | null;
  color: string | null;
  price: number;
  /** How many are left; null when the shop doesn't count them. */
  left: number | null;
  image: string | null;
};

const amount = (value?: string | null) => {
  const n = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? n : 0;
};

const leftOf = (v: WooVariation) => {
  if (v.manage_stock) return Math.max(0, Number(v.stock_quantity ?? 0));
  return v.stock_status === "outofstock" ? 0 : null;
};

/** The option's value as the product spells it, not lower-cased. */
const valueOf = (v: WooVariation, name: string | null) =>
  name && optionOf(v, name)
    ? (v.attributes.find((a) => normOption(a.name) === normOption(name))
        ?.option ?? null)
    : null;

export function toBedProduct(product: Product): BedProduct {
  const options = pickableOptions(product.attributes);
  const color = options.find((o) => isColourOption(o.name)) ?? null;
  const size =
    options.find((o) => normOption(o.name).includes("size")) ??
    options.find((o) => o !== color) ??
    null;

  return {
    slug: product.slug,
    name: product.name,
    image: product.images?.[0]?.src ?? null,
    moq: Math.max(1, product.moq ?? 1),
    sizeOption: size?.name ?? null,
    colorOption: color?.name ?? null,
    swatches: Object.fromEntries(
      (color?.optionSwatches ?? []).map((s) => [normOption(s.value), s.hex]),
    ),
    variants: (product.variations ?? []).map((v) => ({
      id: String(v.id),
      size: valueOf(v, size?.name ?? null),
      color: valueOf(v, color?.name ?? null),
      price: amount(v.sale_price) || amount(v.regular_price) || amount(v.price),
      left: leftOf(v),
      image: v.image?.src ?? null,
    })),
  };
}

export const hasEnough = (variant: BedVariant | null, quantity = 1) =>
  !!variant && (variant.left === null || variant.left >= quantity);

export const isColor = (variant: BedVariant, color?: string | null) =>
  !color || normOption(variant.color) === normOption(color);

/** The bag's record of what was picked, under the product's own names. */
export const picksOf = (product: BedProduct, variant: BedVariant) => ({
  ...(product.colorOption && variant.color
    ? { [product.colorOption]: variant.color }
    : {}),
  ...(product.sizeOption && variant.size
    ? { [product.sizeOption]: variant.size }
    : {}),
});
