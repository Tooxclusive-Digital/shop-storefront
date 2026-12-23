/**
 * What a category's products can be narrowed by, read from the products
 * themselves: every option the shop uses, under the shop's own names
 * (Size, Colour, Scent, Wood), then price and stock. Plain functions, so
 * the page, the chips and the address bar can't disagree.
 */
import type { Product, WooVariation } from "@/features/Products/types/products";
import {
  isColourOption,
  normOption,
  optionLabel,
  optionOf,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { resolveColorSwatch } from "@/shared/constants/product-colors";
import { isProductInStock } from "@/shared/utils/product-stock";
import { priceNow } from "./price";
import { fitsAny, sortValues } from "./sizes";

export type FilterValue = {
  /** As the shop writes it. */
  label: string;
  /** Lower case, for comparing and for the address. */
  value: string;
  /** How many products come in it. */
  count: number;
  hex?: string;
  /** For a colour with no flat shade, such as a print. */
  photo?: string;
};

export type OptionFilter = {
  /** Its name in the address: ?size=m */
  key: string;
  label: string;
  colour: boolean;
  values: FilterValue[];
};

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-up", label: "Price, low to high" },
  { value: "price-down", label: "Price, high to low" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export type Picked = {
  options: Record<string, string[]>;
  min: number | null;
  max: number | null;
  inStock: boolean;
  onSale: boolean;
  sort: Sort;
};

/** Address names the page uses itself; an option called one of these gets a longer one. */
const OWN = new Set(["min", "max", "stock", "sale", "sort"]);

const keyOf = (name: string) => {
  const key = normOption(optionLabel(name)).replace(/[^\p{L}\p{N}]+/gu, "-");
  return OWN.has(key) ? `${key}-option` : key;
};

const variationsOf = (p: Product) =>
  ((p.variations ?? []) as unknown as WooVariation[]).filter(
    (v) => typeof v === "object" && v !== null,
  );

const NO_SHADE = resolveColorSwatch(null);

/** "Blue print", "Ochre & Navy": no one shade shows these, a photo does. */
const isMixed = (name: string) =>
  /\b(print(ed)?|pattern(ed)?|multi\w*|floral|striped?|stripes|check(ed|s)?|plaid|gingham|leopard|camo\w*|tie.?dye|marble[d]?|and)\b|[&+/]/i.test(
    name,
  );

/** The one shade that shows a colour, or nothing when no single one does. */
export function shadeOf(name: string, own?: string | null) {
  if (own) return resolveColorSwatch(name, own);
  if (isMixed(name)) return undefined;
  const shade = resolveColorSwatch(name);
  return shade === NO_SHADE ? undefined : shade;
}

/** The options these products come in, the most used first. */
export function optionFilters(products: Product[]): OptionFilter[] {
  const groups = new Map<
    string,
    {
      label: string;
      colour: boolean;
      used: number;
      values: Map<string, FilterValue>;
    }
  >();

  for (const p of products) {
    for (const option of pickableOptions(p.attributes)) {
      const key = keyOf(option.name);
      if (!key) continue;
      const colour = isColourOption(option.name);
      const group = groups.get(key) ?? {
        label: optionLabel(option.name),
        colour,
        used: 0,
        values: new Map<string, FilterValue>(),
      };
      groups.set(key, group);
      group.used += 1;

      const photo = (value: string) =>
        option.optionImages?.find((i) => normOption(i.value) === value)
          ?.images[0]?.src ??
        variationsOf(p).find((v) => optionOf(v, option.name) === value)?.image
          ?.src ??
        (option.options.length === 1 ? p.images?.[0]?.src : undefined);

      for (const label of new Set(option.options.map((o) => o.trim()))) {
        const value = normOption(label);
        if (!value) continue;
        const known = group.values.get(value) ?? { label, value, count: 0 };
        known.count += 1;
        if (colour && !known.hex && !known.photo) {
          const own = option.optionSwatches?.find(
            (o) => normOption(o.value) === value,
          )?.hex;
          const shade = resolveColorSwatch(label, own);
          const flat = own || shade !== NO_SHADE ? shade : undefined;
          if (isMixed(label) || !flat) known.photo = photo(value);
          if (!known.photo) known.hex = flat;
        }
        group.values.set(value, known);
      }
    }
  }

  return (
    [...groups.entries()]
      .map(([key, g]) => ({
        key,
        label: g.label,
        colour: g.colour,
        used: g.used,
        values: g.colour
          ? [...g.values.values()].sort((a, b) =>
              a.label.localeCompare(b.label),
            )
          : sortValues([...g.values.values()], (v) => v.label),
      }))
      // One value that every product shares narrows nothing.
      .filter((g) => g.values.some((v) => v.count < products.length))
      .sort((a, b) => b.used - a.used)
      .map(({ key, label, colour, values }) => ({ key, label, colour, values }))
  );
}

/** The nearest of 1, 2, 5, 10, 20, 50 and so on, going up. */
const roundStep = (n: number) => {
  const ten = 10 ** Math.floor(Math.log10(n));
  return ten * (n <= ten ? 1 : n <= 2 * ten ? 2 : n <= 5 * ten ? 5 : 10);
};

/** The lowest and highest price, on round numbers, or null when there is no spread. */
export function priceBounds(products: Product[]) {
  const prices = products.map(priceNow).filter((n) => n > 0);
  if (prices.length < 2) return null;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  if (high <= low) return null;
  const step = roundStep((high - low) / 40);
  return {
    min: Math.floor(low / step) * step,
    max: Math.ceil(high / step) * step,
    step,
  };
}

/** Whether the product passes everything picked. */
export function passes(p: Product, picked: Picked): boolean {
  const price = priceNow(p);
  if (picked.min != null && price < picked.min) return false;
  if (picked.max != null && price > picked.max) return false;
  if (picked.onSale && !p.on_sale) return false;
  if (picked.inStock && !isProductInStock(p)) return false;

  const options = pickableOptions(p.attributes);
  const asked = Object.entries(picked.options)
    .filter(([, values]) => values.length)
    .map(([key, values]) => ({
      option: options.find((o) => keyOf(o.name) === key),
      values,
    }));
  if (!asked.length) return true;
  if (
    !asked.every(({ option, values }) =>
      option?.options.some((o) => fitsAny(o, values)),
    )
  )
    return false;

  // Size M in red has to be one thing the shop sells, and in stock when
  // that was asked: not an M in blue beside a red in L.
  const variations = variationsOf(p).filter((v) => v.attributes?.length);
  return (
    !variations.length ||
    variations.some(
      (v) =>
        (!picked.inStock || isProductInStock({ variations: [v] })) &&
        asked.every(({ option, values }) => {
          const has = optionOf(v, option!.name);
          return !has || fitsAny(has, values);
        }),
    )
  );
}

export function sortProducts(products: Product[], sort: Sort): Product[] {
  if (sort === "featured") return products;
  const by = {
    newest: (a: Product, b: Product) =>
      String(b.date_created ?? "").localeCompare(String(a.date_created ?? "")),
    "price-up": (a: Product, b: Product) => priceNow(a) - priceNow(b),
    "price-down": (a: Product, b: Product) => priceNow(b) - priceNow(a),
  }[sort];
  return [...products].sort(by);
}

export const isNarrowed = (p: Picked) =>
  p.min != null ||
  p.max != null ||
  p.inStock ||
  p.onSale ||
  Object.values(p.options).some((v) => v.length);

const number = (v: string | null) => {
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** What the address says is picked. */
export function readPicked(
  params: URLSearchParams,
  filters: OptionFilter[],
): Picked {
  const sort = params.get("sort");
  return {
    options: Object.fromEntries(
      filters
        .map((f) => [f.key, params.getAll(f.key).map(normOption)] as const)
        .filter(([, values]) => values.length),
    ),
    min: number(params.get("min")),
    max: number(params.get("max")),
    inStock: params.get("stock") === "in",
    onSale: params.get("sale") === "on",
    sort: SORTS.find((s) => s.value === sort)?.value ?? "featured",
  };
}

/** The address for what is picked, keeping anything else that was in it. */
export function writePicked(
  params: URLSearchParams,
  filters: OptionFilter[],
  picked: Picked,
): string {
  const next = new URLSearchParams(params);
  for (const key of [...OWN, ...filters.map((f) => f.key)]) next.delete(key);
  for (const [key, values] of Object.entries(picked.options))
    for (const v of values) next.append(key, v);
  if (picked.min != null) next.set("min", String(picked.min));
  if (picked.max != null) next.set("max", String(picked.max));
  if (picked.inStock) next.set("stock", "in");
  if (picked.onSale) next.set("sale", "on");
  if (picked.sort !== "featured") next.set("sort", picked.sort);
  return next.toString();
}
