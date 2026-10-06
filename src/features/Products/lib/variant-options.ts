/**
 * Variant options by whatever name the merchant gave them: Colour, Size,
 * Shade, Length, Scent. Matching used to go through a fixed list of known
 * names (Color, Size, Material, Style, Type), so any other option had no
 * picker, and worse, every variant looked the same to the matcher and the
 * first one went in the cart whatever the shopper wanted.
 *
 * Plain functions, shared by every theme's product page and the bundle
 * picker, so the rule can't drift between them again.
 */

export type OptionAttribute = {
  name: string;
  options: string[];
  variation?: boolean;
};

type VariationAttributes = {
  attributes?: { name: string; option: string }[] | null;
};

type VariationStock = VariationAttributes & {
  stock_status?: string | null;
  in_stock?: boolean | null;
  manage_stock?: boolean | null;
  stock_quantity?: number | null;
};

/** Option name -> picked value, null while nothing is picked. */
export type Picks = Record<string, string | null>;

export const normOption = (s?: string | null) => (s ?? "").trim().toLowerCase();

export const isColourOption = (name: string) => {
  const n = normOption(name);
  return n.includes("color") || n.includes("colour");
};

/** "Colour" for a plain colour option (as the storefronts spell it), else the option's own name. */
export const optionLabel = (name: string) => {
  const n = normOption(name);
  return n === "color" || n === "colour" ? "Colour" : name.trim();
};

/** The options a shopper picks between: variation options with values. */
export function pickableOptions<A extends OptionAttribute>(
  attributes: A[] | null | undefined,
): A[] {
  return (attributes ?? []).filter(
    (a) => a?.variation !== false && (a?.options?.length ?? 0) > 0,
  );
}

/**
 * The first colour option is shown as swatches; every other option (a
 * second colour among them) as buttons with its values written out, since
 * a shade called 320 or a length of 24" has no colour to draw.
 */
export function splitOptions<A extends OptionAttribute>(
  options: A[],
): { colour: A | null; others: A[] } {
  const colour = options.find((a) => isColourOption(a.name)) ?? null;
  return { colour, others: options.filter((a) => a !== colour) };
}

/** The variation's value for an option, matched by name. */
export const optionOf = (v: VariationAttributes, name: string) =>
  normOption(
    v?.attributes?.find((a) => normOption(a.name) === normOption(name))?.option,
  );

/** Whether the variation fits the picks. An unpicked option fits anything. */
export const variationMatches = (v: VariationAttributes, picks: Picks) =>
  Object.entries(picks).every(
    ([name, value]) => !value || optionOf(v, name) === normOption(value),
  );

/**
 * The variation for the picks, or null when that combination doesn't
 * exist. Never quietly the first variation: that's how the wrong shade
 * ends up in the cart.
 */
export function findVariation<V extends VariationAttributes>(
  variations: V[] | null | undefined,
  picks: Picks,
): V | null {
  return (variations ?? []).find((v) => variationMatches(v, picks)) ?? null;
}

const isSoldOut = (v: VariationStock) => {
  if (typeof v.stock_status === "string")
    return v.stock_status.toLowerCase() === "outofstock";
  if (typeof v.in_stock === "boolean") return !v.in_stock;
  return !!v.manage_stock && Number(v.stock_quantity ?? 0) <= 0;
};

/**
 * Whether picking `value` for `name`, beside the other picks, is in
 * stock, nearly gone, or sold out. A hint for the button, never a reason
 * to hide it: picking a sold-out value is how the shopper sees why.
 */
export function optionStock(
  variations: VariationStock[] | null | undefined,
  picks: Picks,
  name: string,
  value: string,
): "in" | "low" | "out" {
  const candidates = (variations ?? []).filter(
    (v) =>
      typeof v === "object" &&
      v !== null &&
      variationMatches(v, { ...picks, [name]: value }),
  );
  if (!candidates.length) return "in";
  if (candidates.every(isSoldOut)) return "out";
  const low = candidates.some((v) => {
    const qty = Number(v.stock_quantity ?? 0);
    return !!v.manage_stock && qty > 0 && qty <= 3;
  });
  return low ? "low" : "in";
}

/** The picks as a cart or quote line records them: each under its option's own name, in the product's order. */
export function pickedAttributes(
  options: OptionAttribute[],
  picks: Picks,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of options) {
    const value = picks[a.name];
    if (value) out[a.name] = value;
  }
  return out;
}

/** "Shade: 320 · Size: 30ml", for a quote line. */
export function variantLabel(
  options: OptionAttribute[],
  picks: Picks,
): string | undefined {
  const parts = Object.entries(pickedAttributes(options, picks)).map(
    ([name, value]) => `${name}: ${value}`,
  );
  return parts.length ? parts.join(" · ") : undefined;
}
