import type {
  Product,
  WooVariation,
} from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionOf,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { findSwatchHex } from "@/shared/constants/product-colors";
import { isProductInStock } from "@/shared/utils/product-stock";
import type { CompareItem } from "@/store/compareSlice";
import { factsOf, type Fact } from "../facts/lines";
import {
  allMeasured,
  isMeasureLine,
  sizeOptionOf,
  sizesOf,
  type ProductSize,
} from "../facts/measure";
import {
  isScentFact,
  lastingOf,
  scentNotesOf,
  type Lasting,
} from "../facts/scent";
import { inSentence } from "../ProductDetails/stock-line";

/** One product as it stands beside the others, in the size picked for it. */
export type Compared = {
  item: CompareItem;
  product: Product;
  sizes: ProductSize[];
  size: ProductSize | null;
  /** Which variants this size comes in, one per colour. */
  variants: WooVariation[];
  price: number | null;
  /** Its colours cost different amounts in this size. */
  priceFrom: boolean;
  inStock: boolean;
  stock: string;
  colours: { name: string; hex: string | null; out: boolean }[];
  /** Something else is to be picked first, on the product's own page. */
  needsPage: string | null;
  notes: string[];
  lasting: Lasting | null;
  facts: Fact[];
};

const priceOf = (v: Pick<Product, "on_sale" | "sale_price" | "price"> & {
  regular_price?: string;
}) => Number((v.on_sale && v.sale_price) || v.regular_price || v.price || 0);

const left = (v: WooVariation | Product) =>
  v.manage_stock ? Number(v.stock_quantity ?? 0) : null;

const sizeNames = (product: Product) =>
  sizesOf(product).map((s) => normOption(s.name));

/**
 * The size each product starts on. Two baskets are only worth comparing
 * at the same size, so it's the one most of them come in; a product
 * without it starts on a size that can be bought.
 */
export function startingSizes(products: Product[]): Record<string, string> {
  const all = products.map(sizeNames);
  let best = "";
  let most = 0;
  for (const name of all.flat()) {
    const n = all.filter((names) => names.includes(name)).length;
    if (n > most) [best, most] = [name, n];
  }
  return Object.fromEntries(
    products.flatMap((p) => {
      const option = sizeOptionOf(p);
      if (!option) return [];
      const sizes = sizesOf(p);
      const start =
        sizes.find((s) => most > 1 && normOption(s.name) === best) ??
        sizes.find((s) =>
          (p.variations ?? []).some(
            (v) =>
              optionOf(v, option.name) === normOption(s.value) &&
              isProductInStock(v),
          ),
        ) ??
        sizes[0];
      return start ? [[p.slug, start.value]] : [];
    }),
  );
}

export function describe(
  item: CompareItem,
  product: Product,
  sizeValue: string | undefined,
): Compared {
  const sizes = sizesOf(product);
  const sizeOption = sizeOptionOf(product);
  const size =
    sizes.find((s) => normOption(s.value) === normOption(sizeValue)) ??
    sizes[0] ??
    null;
  const options = pickableOptions(product.attributes);
  const colourOption = options.find((o) => isColourOption(o.name));

  const variants = ((product.variations ?? []) as WooVariation[]).filter(
    (v) =>
      !sizeOption || optionOf(v, sizeOption.name) === normOption(size?.value),
  );
  const buyable = variants.filter((v) => isProductInStock(v));
  const inStock = variants.length ? buyable.length > 0 : isProductInStock(product);

  const prices = (buyable.length ? buyable : variants)
    .map(priceOf)
    .filter((n) => n > 0);
  const price = prices.length ? Math.min(...prices) : priceOf(product) || null;

  const colours = (colourOption?.options ?? []).flatMap((name) => {
    const own = variants.filter(
      (v) => optionOf(v, colourOption!.name) === normOption(name),
    );
    // Not made in this size at all.
    if (variants.length && !own.length) return [];
    return [
      {
        name,
        hex: findSwatchHex(colourOption!.optionSwatches, name) ?? null,
        out: own.length > 0 && !own.some((v) => isProductInStock(v)),
      },
    ];
  });

  const sizeWord =
    size?.name && sizes.length > 1 ? ` in ${inSentence(size.name)}` : "";
  const some = colours.filter((c) => !c.out).length;
  const one = variants.length === 1 ? left(variants[0]) : variants.length ? null : left(product);
  const stock = !inStock
    ? isProductInStock(product)
      ? `Sold out${sizeWord}`
      : sizes.length > 1
        ? "Sold out in every size"
        : "Sold out"
    : colours.length > 1
      ? some === colours.length
        ? `In stock in ${some} colours`
        : `${some} of ${colours.length} colours in stock`
      : one !== null && one <= 3
        ? `Only ${one} left${sizeWord}`
        : "In stock";

  const other = options.find((o) => o !== sizeOption && o.options.length > 1);

  return {
    item,
    product,
    sizes,
    size,
    variants,
    price,
    priceFrom: new Set(prices).size > 1,
    inStock,
    stock,
    colours,
    needsPage: other
      ? isColourOption(other.name)
        ? "Choose a colour"
        : "Choose yours"
      : null,
    notes: scentNotesOf(product).flatMap((t) => t.notes),
    lasting: lastingOf(product, size?.value),
    facts: [
      ...factsOf(product),
      // Specs a merchant filled in as a table say the same kind of thing.
      ...(product.specs ?? []).flatMap((g) =>
        g.items.map((i) => ({
          // Some tables are numbered rather than labelled.
          label: /^\d+$/.test(i.label) ? null : i.label,
          text: i.unit ? `${i.value} ${i.unit}` : i.value,
        })),
      ),
    ].filter(
      (f) =>
        !isScentFact(f) &&
        !isMeasureLine(f.label ? `${f.label}: ${f.text}` : f.text),
    ),
  };
}

/** The same thing under the names different products call it by. */
const SAME: [RegExp, string][] = [
  [/^(material|materials|fabric|made (of|from)|composition)$/i, "Made of"],
  [/^(ideal for|perfect for|best for|use|usage)$/i, "Good for"],
  [/^(net contents?|volume|capacity|contents)$/i, "Holds"],
  [/^(care|care instructions?|cleaning)$/i, "Care"],
];
const rowName = (label: string) =>
  SAME.find(([re]) => re.test(label.trim()))?.[1] ??
  label.trim().charAt(0).toUpperCase() + label.trim().slice(1).toLowerCase();

export type FactRow = { label: string; values: string[][] };

/**
 * What the shop wrote about each product, line up against line. What
 * every shopper asks (what it's made of, its care) gets a row even when
 * one product alone says it, as does any label two of them share. The
 * rest goes under "Good to know", so the table isn't mostly gaps.
 */
export function factRows(all: Compared[]): FactRow[] {
  const said = all.map((c) =>
    c.facts.map((f) => ({ ...f, row: f.label ? rowName(f.label) : null })),
  );
  const labels = [
    ...new Set(said.flat().flatMap((f) => (f.row ? [f.row] : []))),
  ];
  const shared = labels.filter(
    (l) =>
      SAME.some(([, name]) => name === l) ||
      said.filter((facts) => facts.some((f) => f.row === l)).length > 1,
  );
  const rows = shared.map((label) => ({
    label,
    values: said.map((facts) =>
      facts.filter((f) => f.row === label).map((f) => f.text),
    ),
  }));
  const rest = said.map((facts) =>
    facts
      .filter((f) => !f.row || !shared.includes(f.row))
      .map((f) => (f.label ? `${f.label}: ${f.text}` : f.text))
      .slice(0, 5),
  );
  if (rest.some((r) => r.length)) {
    rows.push({ label: "Good to know", values: rest });
  }
  return rows;
}

/**
 * What stands out, in at most two words each: a label is only given when
 * exactly one product earns it. Price and size only count when all of
 * them are shown in the same size: a face towel is always cheaper than a
 * bath towel.
 */
export function standouts(all: Compared[]): string[][] {
  const tags: string[][] = all.map(() => []);
  if (all.length < 2) return tags;

  const give = (tag: string, value: (c: Compared) => number | null) => {
    const scored = all
      .map((c, i) => ({ i, n: value(c) }))
      .filter((x): x is { i: number; n: number } => x.n !== null)
      .sort((a, b) => b.n - a.n);
    if (scored.length < 2 || scored[0].n === scored[1].n) return;
    if (tags[scored[0].i].length < 2) tags[scored[0].i].push(tag);
  };

  const sameSize =
    new Set(all.map((c) => normOption(c.size?.name))).size === 1;
  if (sameSize) {
    give("Lowest price", (c) => (c.inStock && c.price ? -c.price : null));
  }
  if (new Set(all.map((c) => c.lasting?.unit)).size === 1) {
    give("Lasts longest", (c) => c.lasting?.to ?? null);
  }
  give("Bought most", (c) => c.product.bought_by || null);
  if (sameSize && all.every((c) => allMeasured(c.size ? [c.size] : []))) {
    // By what it holds when every depth is known, else by its front: one
    // without a depth isn't smaller for it.
    const deep = all.every((c) => c.size!.measure!.depth);
    give("Biggest", (c) => {
      const m = c.size!.measure!;
      return m.width * m.height * (deep ? m.depth! : 1);
    });
  }
  return tags;
}

