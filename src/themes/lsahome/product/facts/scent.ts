import type { Product } from "@/features/Products/types/products";
import { factsOf, linesOf } from "./lines";
import { getMetaValue } from "@/features/Products/config/product-sections";

export type ScentNotes = { label: string | null; notes: string[] }[];

/** "Fragrance notes", "Key Notes", "Fragrance blend"… but not "Fragrance Type". */
const NOTES =
  /^((key\s+)?(fragrance\s+|scent\s+)?(notes|blend)|fragrance|scent)$/i;
const TIER = /^(top|heart|middle|base)(\s+notes?)?$/i;

/** "3-4months", "Up to 60 hours". */
const SPAN =
  /(\d+)\s*(?:(?:-|–|to)\s*(\d+)\s*)?(months?|hours?|hrs?)\b/i;

/** Whether a fact is one the scent and how long it lasts already say. */
export const isScentFact = (fact: { label: string | null; text: string }) =>
  (!!fact.label && (NOTES.test(fact.label) || TIER.test(fact.label))) ||
  (SPAN.test(fact.text) &&
    /life|last|burn|time|months|hours/i.test(fact.label ?? fact.text));

const splitNotes = (text: string) => {
  const parts = text
    .replace(/[.\s]+$/, "")
    .split(/\s*,\s*/)
    .map((note) => note.replace(/^and\s+/i, "").trim())
    .filter(Boolean);
  const notes = parts.length === 1 ? parts[0].split(/\s+and\s+/i) : parts;
  // A sentence about the scent isn't a list of what it smells of.
  return notes.some((n) => n.length > 48) ? [] : notes;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/** What it smells of, when the shop says: one list, or top, heart and base. */
export function scentNotesOf(product: Product): ScentNotes {
  const facts = factsOf(product);

  const tiers = facts
    .filter((f) => f.label && TIER.test(f.label))
    .map((f) => ({
      label: cap(TIER.exec(f.label!)![1]),
      notes: splitNotes(f.text),
    }))
    .filter((t) => t.notes.length);
  if (tiers.length) return tiers;

  const line = facts.find((f) => f.label && NOTES.test(f.label));
  if (!line) return [];

  // "Top - Sage, Cloves; Heart - Linden; Base - Cedarwood" on one line.
  const inline = line.text.split(/\s*;\s*/).flatMap((part) => {
    const m = /^(top|heart|middle|base)\s*[-–:]\s*(.+)$/i.exec(part);
    return m ? [{ label: cap(m[1]), notes: splitNotes(m[2]) }] : [];
  });
  if (inline.length) return inline.filter((t) => t.notes.length);

  const notes = splitNotes(line.text);
  return notes.length ? [{ label: null, notes }] : [];
}

export type Lasting = {
  from: number;
  to: number;
  unit: "months" | "hours";
  /** "3 to 4 months", "60 hours". */
  text: string;
};

/** "500ml", "1500ML": which size of bottle a line is about. */
const VOLUME = /(\d+)\s*(?:ml|oz|l)\b/i;

/**
 * How long a scent lasts, when the shop says. Bottles of two sizes last
 * different times, so the size picked decides which line counts.
 */
export function lastingOf(
  product: Product,
  size?: string | null,
): Lasting | null {
  const spans = linesOf(getMetaValue(product, "details")).flatMap((line) => {
    const m = SPAN.exec(line);
    if (!m) return [];
    return [{ m, volume: VOLUME.exec(line)?.[1] ?? null }];
  });
  const wanted = VOLUME.exec(size ?? "")?.[1] ?? null;
  const hit =
    spans.find((s) => wanted && s.volume === wanted) ??
    spans.find((s) => !s.volume) ??
    (spans.length === 1 ? spans[0] : undefined);
  if (!hit) return null;

  const from = Number(hit.m[1]);
  const to = Number(hit.m[2] ?? hit.m[1]);
  const unit = /^mon/i.test(hit.m[3]) ? "months" : "hours";
  return {
    from,
    to,
    unit,
    text: from === to ? `${from} ${unit}` : `${from} to ${to} ${unit}`,
  };
}
