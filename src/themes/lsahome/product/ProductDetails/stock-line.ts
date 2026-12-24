import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionStock,
} from "@/features/Products/lib/variant-options";
import { isProductInStock } from "@/shared/utils/product-stock";
import type { ProductSize } from "../facts/measure";
import type { ProductVariant } from "./use-product-variant";

const COUNT = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "in large", but still "in King": bed sizes are names. */
export const inSentence = (name: string) =>
  /^(extra\s|small|medium|large|bath|face|hand|xx?l)/i.test(name)
    ? name.toLowerCase()
    : name;

/** "small", "small and medium", "small, medium and large". */
export const listOf = (words: string[]) =>
  words.length < 2
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

const FEW = 3;

/**
 * One line under the price that says what can be bought: how many are
 * left when it's few, and when this pick is sold out, what isn't.
 */
export function stockLine(
  product: Product,
  variant: ProductVariant,
  sizes: ProductSize[],
): { text: string; few: boolean } {
  const { picks, options, isInStock, isUnavailable, left } = variant;
  const variations = product.variations ?? [];
  const sizeOption = options.find((o) =>
    o.options.some((v) => sizes.some((s) => s.value === v)),
  );
  const sizeName = (value?: string | null) => {
    const size = sizes.find((s) => normOption(s.value) === normOption(value));
    return inSentence(size?.name ?? value ?? "");
  };
  const picked =
    sizeOption && sizeOption.options.length > 1
      ? sizeName(picks[sizeOption.name])
      : "";

  if (isUnavailable) return { text: "Not made in this combination", few: false };

  if (isInStock) {
    if (left === null || left > 10) return { text: "In stock", few: false };
    const inSize = picked ? ` in ${picked}` : "";
    return left <= FEW
      ? { text: `Only ${left} left${inSize}`, few: true }
      : { text: `${left} left${inSize}`, few: false };
  }

  const sellable = isProductInStock(product);
  if (sellable && sizeOption && picked) {
    const others = sizeOption.options.filter(
      (v) => optionStock(variations, picks, sizeOption.name, v) !== "out",
    );
    if (others.length) {
      return {
        text: `Sold out in ${picked}. In stock in ${
          others.length > 4 ? `${others.length} other sizes` : listOf(others.map(sizeName))
        }`,
        few: false,
      };
    }
  }
  if (sellable) {
    const colour = options.find((o) => isColourOption(o.name));
    const others = colour
      ? colour.options.filter(
          (v) => optionStock(variations, picks, colour.name, v) !== "out",
        )
      : [];
    if (colour && others.length) {
      return {
        text: `Sold out in ${picks[colour.name]}. In stock in ${
          others.length > 4 ? `${others.length} other colours` : listOf(others)
        }`,
        few: false,
      };
    }
    return { text: "This one is sold out. Others are in stock", few: false };
  }

  const many = sizeOption?.options.length ?? 0;
  if (many === 2) return { text: "Sold out in both sizes", few: false };
  return {
    text: many > 2 ? `Sold out in all ${COUNT[many] ?? many} sizes` : "Sold out",
    few: false,
  };
}
