import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionOf,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";

export type ProductPhoto = {
  src: string;
  video?: boolean;
  /** Set on a photo of another colour than the one picked. */
  colour?: string;
};

/** The product's colour option, if it has one. */
export const colourOption = (product: Product) =>
  pickableOptions(product.attributes).find((a) => isColourOption(a.name)) ??
  null;

/** The photos of one colour: the gallery tagged to it, then its variants'. */
export function coloursPhotos(product: Product, colour: string): string[] {
  const option = colourOption(product);
  if (!option) return [];
  const tagged =
    option.optionImages?.find((o) => normOption(o.value) === normOption(colour))
      ?.images ?? [];
  const own = (product.variations ?? [])
    .filter((v) => optionOf(v, option.name) === normOption(colour))
    .flatMap((v) => [v.image, ...(v.images ?? [])]);
  return unique([...tagged, ...own].map((i) => i?.src));
}

/**
 * The colour a product page opens on: the one in its first photo, so the
 * page matches the card that led here, unless that one is sold out.
 */
export function openingColour(
  product: Product,
  sells: (colour: string) => boolean,
): string | null {
  const option = colourOption(product);
  if (!option) return null;
  const first = product.images?.[0]?.src;
  const pictured = option.options.find(
    (c) => !!first && coloursPhotos(product, c).includes(first),
  );
  if (pictured && sells(pictured)) return pictured;
  return option.options.find(sells) ?? pictured ?? option.options[0] ?? null;
}

/**
 * Every photo, in the order to show them: the product's own in the
 * merchant's order, or the picked colour's first once the shopper has
 * picked one, then the other colours, each named. The video is last.
 */
export function productPhotos(
  product: Product,
  colour: string | null,
  picked: boolean,
): ProductPhoto[] {
  const option = colourOption(product);
  const own = colour ? coloursPhotos(product, colour) : [];
  const elsewhere = new Map<string, string>();
  for (const other of option?.options ?? []) {
    if (normOption(other) === normOption(colour)) continue;
    for (const src of coloursPhotos(product, other))
      if (!own.includes(src) && !elsewhere.has(src)) elsewhere.set(src, other);
  }

  const listed = unique(product.images?.map((i) => i?.src) ?? []).filter(
    (src) => !elsewhere.has(src),
  );
  const rest = unique(
    option ? [] : (product.variations ?? []).map((v) => v.image?.src),
  );
  const mine = unique(
    picked ? [...own, ...listed, ...rest] : [...listed, ...own, ...rest],
  );

  const photos: ProductPhoto[] = [
    ...mine.map((src) => ({ src })),
    ...[...elsewhere].map(([src, name]) => ({ src, colour: name })),
  ];
  if (!photos.length && !product.video?.src)
    photos.push({ src: PRODUCT_IMAGE_PLACEHOLDER });
  if (product.video?.src) photos.push({ src: product.video.src, video: true });
  return photos;
}

export const unique = (srcs: (string | null | undefined)[]) => [
  ...new Set(srcs.filter((s): s is string => !!s)),
];
