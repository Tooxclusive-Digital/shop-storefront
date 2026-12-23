import type { OptionFilter, Picked } from "../lib/category-filters";

/** "Size" as "sizes", "Finish" as "finishes", "Body" as "bodies". */
const many = (label: string) => {
  const word = label.toLowerCase();
  if (!/^[\p{L} ]+$/u.test(word)) return "options";
  if (/(s|x|z|ch|sh)$/.test(word)) return `${word}es`;
  return /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`;
};

const list = (parts: string[]) =>
  parts.length < 3
    ? parts.join(" or ")
    : `${parts.slice(0, -1).join(", ")} or ${parts.at(-1)}`;

/** Why the rest isn't showing: "4 more in other sizes, or sold out". */
export function leftOut(
  count: number,
  picked: Picked,
  filters: OptionFilter[],
): string {
  const options = filters
    .filter((f) => picked.options[f.key]?.length)
    .map((f) => many(f.label));
  const reasons = [
    options.length ? `in other ${list([...new Set(options)])}` : null,
    picked.min != null || picked.max != null ? "at other prices" : null,
    picked.onSale ? "not on sale" : null,
    picked.inStock ? "sold out" : null,
  ].filter((r) => r != null);

  const last = reasons.pop();
  return `${count} more ${reasons.length ? `${reasons.join(", ")}, or ` : ""}${last ?? ""}`.trim();
}
