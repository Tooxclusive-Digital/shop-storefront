import type { Product } from "@/features/Products/types/products";
import {
  normOption,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { factLines } from "./lines";

/** A size as it is drawn, in cm, and as it is written. */
export type Measure = {
  /** Across the front. */
  width: number;
  /** Up: the height of a basket, the length of a towel laid flat. */
  height: number;
  /** Front to back, for something that stands up. */
  depth: number | null;
  /** Its height with handles, when that is given too. */
  full: number | null;
  /** Laid flat (a towel, a throw) or standing (a basket, a box). */
  flat: boolean;
  /** "50 × 37 × 36 cm", in the merchant's own unit. */
  text: string;
  /** "50 cm wide, 37 long, 36 tall (41 with its handles)". */
  sentence: string;
};

export type ProductSize = {
  /** The option's value, as the shop stores it. */
  value: string;
  /** Its name alone: "Large" from "Large - 46 (W) x 33 (L) cm". */
  name: string;
  measure: Measure | null;
};

const NUMBER = String.raw`\d+(?:\.\d+)?`;
/** "50 (W)", "36 (41H)", "49cm (W)", '18"', "48/22 (D)", "130". */
const PART = String.raw`(${NUMBER})(?:\s*/\s*(${NUMBER}))?\s*(?:cm|inches|in|["”″])?\s*(?:\(\s*(${NUMBER})?\s*([WLHD])\s*\))?\s*(?:cm|inches|in\b|["”″])?`;
const MEASURE = new RegExp(
  `${PART}\\s*[x×*]\\s*${PART}(?:\\s*[x×*]\\s*${PART})?(\\s*(?:cm|inches|in\\b|["”″]))?`,
  "i",
);
const CM_PER_INCH = 2.54;

type Side = { n: number; other: number | null; axis: string | null };

const round = (n: number) => Math.round(n * 10) / 10;

/** Things that stand up: with two measurements, the second is a height. */
const STANDS =
  /basket|box|trunk|\bbin\b|\bbins\b|storage|vase|ladder|hamper|bench|stool|table\b(?! linen| cover| mat| runner)/i;
const HANDLES = /basket|hamper/i;

function readMeasure(source: string, about: string): Measure | null {
  const m = MEASURE.exec(source);
  if (!m) return null;

  const sides: Side[] = [];
  for (let i = 1; i <= 9; i += 4) {
    if (!m[i]) continue;
    const inner = m[i + 2];
    sides.push({
      n: Number(m[i]),
      // "36 (41H)" and "29/41 (H)" both give a second height.
      other: inner ? Number(inner) : m[i + 1] ? Number(m[i + 1]) : null,
      axis: m[i + 3]?.toUpperCase() ?? null,
    });
  }
  if (sides.length < 2 || sides.some((s) => !(s.n > 0))) return null;

  const inches = /["”″]|inches|\bin\b/i.test(m[0]);
  const toCm = (n: number) => round(inches ? n * CM_PER_INCH : n);
  const unit = inches ? "inches" : "cm";
  const low = (s: Side) => Math.min(s.n, s.other ?? s.n);
  const high = (s: Side) => Math.max(s.n, s.other ?? s.n);

  const flat =
    sides.length === 2 &&
    !sides.some((s) => s.axis === "H") &&
    !STANDS.test(about);

  if (flat) {
    const [a, b] = sides;
    return {
      width: toCm(a.n),
      height: toCm(b.n),
      depth: null,
      full: null,
      flat: true,
      text: `${a.n} × ${b.n} ${unit}`,
      sentence: `${a.n} by ${b.n} ${unit}`,
    };
  }

  const taken = new Set<Side>();
  const take = (side?: Side) => {
    if (side) taken.add(side);
    return side;
  };
  const left = () => sides.filter((s) => !taken.has(s));
  const up = take(sides.find((s) => s.axis === "H") ?? sides[sides.length - 1])!;
  const across = take(left().find((s) => s.axis === "W") ?? left()[0])!;
  const back = take(left()[0]) ?? null;

  const full = up.other !== null && high(up) > low(up) ? high(up) : null;
  // The front is its longer side, whichever way it was written down.
  const front = back ? Math.max(high(across), high(back)) : high(across);
  const side = back ? Math.min(high(across), high(back)) : null;
  const tall = full
    ? ` (${full} ${HANDLES.test(about) ? "with its handles" : "at its tallest"})`
    : "";

  return {
    width: toCm(front),
    height: toCm(low(up)),
    depth: side === null ? null : toCm(side),
    full: full === null ? null : toCm(full),
    flat: false,
    text: [front, side, low(up)].filter((n) => n !== null).join(" × ") + ` ${unit}`,
    sentence: `${front} ${unit} wide, ${side === null ? "" : `${side} deep, `}${low(up)} tall${tall}`,
  };
}

/** "Large", from "Large - 46 (W) x 33 (L) x 31.5 (37H) cm". */
const nameOf = (value: string) => {
  const m = MEASURE.exec(value);
  if (!m) return value.trim();
  return (
    value
      .slice(0, m.index)
      .replace(/[\s\-–:(]+$/, "")
      .trim() || value.trim()
  );
};

/** What a measurement in the text belongs to: "Bath Towel Size: 80 x 140". */
const keyOf = (label: string) =>
  normOption(label)
    .replace(/^(available in .*|sizes?|dimensions?)\s*:/, "")
    .replace(/\b(sizes?|dimensions?|dimensio|approx(imately)?)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

type Written = { key: string; source: string };

function writtenMeasures(product: Product): Written[] {
  return factLines(product)
    .flatMap((line) => line.split(";"))
    .flatMap((source) => {
      const m = MEASURE.exec(source);
      if (!m) return [];
      const after = source.slice(m.index + m[0].length);
      return [{ key: keyOf(source.slice(0, m.index) + " " + after), source }];
    });
}

const isSizeOption = (name: string) => /size|dimension/i.test(name);

/** The option a product's sizes come in, if it has one. */
export const sizeOptionOf = (product: Pick<Product, "attributes">) =>
  pickableOptions(product.attributes).find((o) => isSizeOption(o.name)) ?? null;

/**
 * Every size a product comes in, with its measurements wherever the shop
 * wrote them: in the option itself, in the Details or in the specs. A
 * product with no sizes to pick gets one entry when its own size is
 * written down, and none when it isn't.
 */
export function sizesOf(product: Product): ProductSize[] {
  const about = [
    product.name,
    ...(product.categories ?? []).map((c) => c.name),
  ].join(" ");
  const option = sizeOptionOf(product);
  const written = writtenMeasures(product);
  const only = written.length === 1 ? written[0] : null;

  if (!option) {
    const measure = only && !only.key ? readMeasure(only.source, about) : null;
    return measure ? [{ value: "", name: "", measure }] : [];
  }

  const sizes = option.options.map((value) => {
    const name = nameOf(value);
    const key = keyOf(name);
    const found =
      written.find((w) => w.key === key) ??
      // One size and one measurement, whatever the line calls it.
      (option.options.length === 1 && only && !only.key ? only : undefined);
    return {
      value,
      name,
      measure:
        readMeasure(value, about) ??
        (found ? readMeasure(found.source, about) : null),
    };
  });
  // Drawn beside each other they read as a row, biggest first, whatever
  // order they were typed in. Named ones keep the shop's order.
  const area = (s: ProductSize) => s.measure!.width * s.measure!.height;
  return allMeasured(sizes) ? sizes.sort((a, b) => area(b) - area(a)) : sizes;
}

/** Whether a line is a measurement: it is shown as the size, not again. */
export const isMeasureLine = (line: string) =>
  MEASURE.test(line) || /^(sizes?|dimensions?|available in)\b/i.test(line);

/** All drawn or none: two sizes to scale beside one that isn't mislead. */
export const allMeasured = (sizes: ProductSize[]) =>
  sizes.length > 0 && sizes.every((s) => s.measure);

/** Furniture is too big, and too particular, for a plain drawing of it. */
const NOT_DRAWN = /bed\s?frame|mattress|headboard|sofa|couch/i;

/** Whether a product's sizes are drawn, or only named. */
export const canDraw = (
  product: Pick<Product, "name" | "categories">,
  sizes: ProductSize[],
) =>
  allMeasured(sizes) &&
  !NOT_DRAWN.test(
    [product.name, ...(product.categories ?? []).map((c) => c.name)].join(" "),
  );

