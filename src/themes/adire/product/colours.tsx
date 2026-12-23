import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { shadeOf } from "../lib/category-filters";

/** The product's colours: dots where the shop has set them, else a count. */
export function Colours({
  product,
  className = "text-[15px]",
  byName,
}: {
  product?: Product;
  /** For the words, when there are no dots. */
  className?: string;
  /** Work out the dots from the names where the shop has set none. */
  byName?: boolean;
}) {
  const colour = pickableOptions(product?.attributes).find((a) =>
    isColourOption(a.name),
  );
  if (!colour || colour.options.length < 2) return null;

  let swatches = colour.optionSwatches ?? [];
  if (byName && swatches.length < colour.options.length)
    swatches = colour.options.flatMap((value) => {
      const own = swatches.find((s) => s.value === value)?.hex;
      const hex = shadeOf(value, own);
      return hex ? [{ value, hex }] : [];
    });

  if (swatches.length < colour.options.length) {
    return (
      <p className={`mt-1 text-muted-foreground ${className}`}>
        {colour.options.length} colours
      </p>
    );
  }
  return (
    <ul
      className="mt-2 flex flex-wrap gap-1.5"
      aria-label={`${swatches.length} colours`}
    >
      {swatches.slice(0, 8).map((s) => (
        <li
          key={s.value}
          title={s.value}
          className="size-3.5 rounded-full ring-1 ring-foreground/25 ring-inset"
          style={{ backgroundColor: s.hex }}
        >
          <span className="sr-only">{s.value}</span>
        </li>
      ))}
    </ul>
  );
}
