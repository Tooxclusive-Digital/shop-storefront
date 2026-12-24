import type { Product } from "@/features/Products/types/products";
import { getMetaValue } from "@/features/Products/config/product-sections";

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&ndash;": "–",
  "&mdash;": "—",
  "&times;": "×",
  "&lt;": "<",
  "&gt;": ">",
};

/** "night's" as a printer would set it, which shows at heading size. */
export const curly = (text: string) =>
  text.replace(/([A-Za-z])'([A-Za-z])/g, "$1’$2");

/** Text a merchant typed, one entry per line, without its tags. */
export function linesOf(html?: string | null): string[] {
  if (!html) return [];
  return html
    .replace(/<\/?(p|div|li|ul|ol|br|h[1-6]|tr|table|tbody)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? e)
    .split("\n")
    .map((line) =>
      curly(line)
        .replace(/\s+/g, " ")
        .replace(/^\s*[-–•*]\s+/, "")
        .trim(),
    )
    .filter(Boolean);
}

/** Whether the text holds something plain lines would lose. */
export const isRich = (html?: string | null) =>
  /<(table|img|a|iframe|video)\b/i.test(html ?? "");

export type Fact = { label: string | null; text: string };

const LABELLED = /^([A-Za-z][^:]{1,38}?)\s*:\s*(\S.*)$/;

/** "Material: Cotton" as its two halves; any other line keeps its words. */
const toFact = (line: string): Fact => {
  const m = LABELLED.exec(line);
  return m ? { label: m[1], text: m[2] } : { label: null, text: line };
};

/**
 * A product's Details, line by line. Some are written as one line of
 * "Material: Cotton | Care: Machine wash", which is as many facts.
 */
export function factsOf(product: Product): Fact[] {
  return linesOf(getMetaValue(product, "details")).flatMap((line) => {
    const parts = line.split(/\s+\|\s+/);
    return (parts.length > 1 && parts.every((p) => LABELLED.test(p))
      ? parts
      : [line]
    )
      .filter((part) => !/^[^:]+:$/.test(part))
      .map(toFact);
  });
}

/** Every line that may hold a size or a time: Details, then the specs. */
export function factLines(product: Product): string[] {
  return [
    ...linesOf(getMetaValue(product, "details")),
    ...(product.specs ?? []).flatMap((group) =>
      (group.items ?? []).map(
        (item) =>
          `${item.label}: ${item.unit ? `${item.value} ${item.unit}` : item.value}`,
      ),
    ),
  ];
}
