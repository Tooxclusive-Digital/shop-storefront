import type {
  Product,
  WooVariation,
} from "@/features/Products/types/products";
import { normOption, optionOf } from "@/features/Products/lib/variant-options";
import type { MattressRangeV1 } from "@/config/types/pages/Product/mattress-page.types";
import { isProductInStock } from "@/shared/utils/product-stock";
import { sizeKey } from "../../home/bed/bed-size";
import { sizeOptionOf } from "../facts/measure";

/** The size most beds are, so the one a page opens on. */
export const USUAL_SIZE = "King";

export type MattressSize = {
  /** The variant's id, or null for a size that isn't sold. */
  id: string | null;
  /** The option's value, as the shop stores it. */
  value: string;
  name: string;
  /** In cm. Null for a size the page's settings don't measure. */
  width: number | null;
  length: number | null;
  /** "6 × 6.3" */
  feet: string | null;
  price: number | null;
  inStock: boolean;
  /** How many are left, or null when the shop doesn't count them. */
  left: number | null;
};

/** Every size a mattress is sold in, smallest first as the range lists
 *  them, with what it costs now and whether there is one. */
export function mattressSizes(
  product: Pick<Product, "attributes" | "variations">,
  range: MattressRangeV1,
): MattressSize[] {
  const option = sizeOptionOf(product);
  if (!option) return [];
  const place = (name: string) => {
    const at = range.sizes.findIndex((s) => sizeKey(s.name) === sizeKey(name));
    return at < 0 ? range.sizes.length : at;
  };
  return option.options
    .map((value) => {
      const variant = ((product.variations ?? []) as WooVariation[]).find(
        (v) => optionOf(v, option.name) === normOption(value),
      );
      const known = range.sizes[place(value)];
      const measured = !!known?.width && !!known.length;
      return {
        id: variant ? String(variant.id) : null,
        value,
        name: known?.name || value,
        width: measured ? known.width : null,
        length: measured ? known.length : null,
        feet: known?.feet || null,
        price: variant
          ? Number(
              (variant.on_sale && variant.sale_price) ||
                variant.regular_price ||
                variant.price ||
                0,
            ) || null
          : null,
        inStock: !!variant && isProductInStock(variant),
        left: variant?.manage_stock ? Number(variant.stock_quantity ?? 0) : null,
      };
    })
    .sort((a, b) => place(a.value) - place(b.value));
}

export const sameSize = (sizes: MattressSize[], name?: string | null) =>
  sizes.find((s) => sizeKey(s.value) === sizeKey(name)) ?? null;

/** The two in stock closest in width to one that isn't. */
export const nearest = (sizes: MattressSize[], to: MattressSize) =>
  sizes
    .filter((s) => s.inStock && s.width !== null)
    .sort(
      (a, b) =>
        Math.abs(a.width! - (to.width ?? 0)) -
        Math.abs(b.width! - (to.width ?? 0)),
    )
    .slice(0, 2)
    .map((s) => s.name)
    .join(" or ");

const FEW = 3;

/** "Only 2 left in King", "Sold out in King. Try Queen or US King". */
export function sizeStock(size: MattressSize, sizes?: MattressSize[]) {
  if (!size.inStock) {
    const others = sizes ? nearest(sizes, size) : "";
    return `Sold out in ${size.name}${others ? `. Try ${others}` : ""}`;
  }
  return size.left !== null && size.left <= FEW
    ? `Only ${size.left} left in ${size.name}`
    : `In stock in ${size.name}`;
}
