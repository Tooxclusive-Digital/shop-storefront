const baseColorSwatchMap: Record<string, string> = {
  Anthracite: "#2F3437",
  Sage: "#A5B39E",
  "French Blue": "#4A6FA5",
  Sangria: "#8B1E3F",
  Bronze: "#A97142",
  Brown: "#8B4513",
  Apricot: "#FBBA89",
  SteelGrey: "#7A7F85",
  Black: "#000000",
  White: "#FFFFFF",
  Ecru: "#F5E9D3",
  Oat: "#DDD2B4",
  Espresso: "#4B3621",
  Rose: "#E7A1B0",
  Bordeaux: "#5C011A",
  Bodeaux: "#5C011A",
  Eggplant: "#3D033E",
  "Placid Blue": "#8FBCE6",
  "Indigo Blue": "#3F5185",
  "Navy Blue": "#0A1D4D",
  Mint: "#B6E5C6",
  Emerald: "#009B77",

  Stone: "#A69C8C",
  Copper: "#B87333",
  "Hunter Green": "#355E3B",
  "Blood Orange": "#CB3A1D",
  Mineral: "#8FA8A8",

  Asphalt: "#2B2B2B",
  Pewter: "#8A8F93",
  Taupe: "#8B7E74",
  Natural: "#E6DCCF",

  Sand: "#D8CFC4",
  "Dusty Pink": "#D8A7B1",
  Grey: "#9CA3AF",
  Cream: "#FFF1D6",

  // Names seen in real product/theme data that the exact-match map
  // was previously missing entirely — silently rendered as flat grey.
  Beige: "#D8C9AE",
  Blue: "#6E8CA0",
  Blush: "#E3C4C0",
  Charcoal: "#4A4A48",
  "Charcoal Grey": "#4A4A48",
  Ivory: "#FFFFF0",
  Olive: "#708238",
  Burgundy: "#800020",
  Terracotta: "#C46B4A",
  Mustard: "#D9A441",
  Lavender: "#C7B8E8",
  Teal: "#2F7A7A",
  Coral: "#E8836B",
  Gold: "#C9A85C",
  Silver: "#C0C0C0",
  Denim: "#4A6D8C",
  Khaki: "#C3B091",
  Rust: "#B7410E",
  Plum: "#5B3256",
  Slate: "#5F6B75",

  Default: "#E5E7EB",
};

// Automatically add lowercase versions so callers can look up either
// casing without normalizing first.
export const colorSwatchMap: Record<string, string> = Object.entries(
  baseColorSwatchMap,
).reduce(
  (acc, [key, value]) => {
    acc[key] = value; // original
    acc[key.toLowerCase()] = value; // lowercase
    return acc;
  },
  {} as Record<string, string>,
);

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

/** Strip qualifier words that don't change the swatch color (e.g. "Dark
 * Navy Blue" -> "navy blue"), so multi-word names still hit a match even
 * when they carry a modifier our map wasn't written with. */
const QUALIFIER_WORDS = new Set([
  "dark",
  "light",
  "deep",
  "pale",
  "soft",
  "muted",
  "bright",
  "dusty",
  "vintage",
  "classic",
]);

function stripQualifiers(name: string): string {
  const words = name.split(/\s+/).filter((w) => !QUALIFIER_WORDS.has(w));
  return words.length ? words.join(" ") : name;
}

/** True only in a browser context where the CSS engine can tell us
 * whether a string is a real CSS color keyword (covers the full
 * CSS Color Module named-colors list — "tomato", "goldenrod",
 * "cornflowerblue", etc. — for free, no hand-maintained list needed).
 *
 * This makes resolveColorSwatch's result depend on where it runs: the
 * server (no window/CSS) always says no, a hydrated client can say yes.
 * A caller that renders the same swatch during SSR and the first client
 * pass never hits that split — pass `allowCssKeywords: false` (the
 * default) until past useHydrated(), then true. Skipping that gate is a
 * hydration mismatch (React sees a different style attribute server vs.
 * client and can't patch it up), so every render-time caller must gate
 * this explicitly rather than relying on a default of "browser only". */
function cssRecognizesColor(name: string): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") {
    return false;
  }
  try {
    return CSS.supports("color", name);
  } catch {
    return false;
  }
}

/**
 * Resolve a product/variant color name (e.g. "Blood Orange", "Charcoal
 * Grey", "Tomato") to a real swatch color, instead of the old
 * exact-match-or-grey lookup that silently fell back to flat grey for
 * anything not hand-added to colorSwatchMap.
 *
 * Resolution order:
 *  1. Exact match (any casing) against the curated map — these are the
 *     colors we know the store actually sells and want pixel-perfect.
 *  2. Qualifier-stripped match ("Dark Navy Blue" -> "Navy Blue").
 *  3. Real CSS color keyword (client-side only) — covers hundreds of
 *     standard names ("Tomato", "SeaGreen", "Goldenrod"...) with zero
 *     maintenance.
 *  4. Last-word match — for compound names like "Storm Grey" or
 *     "Midnight Blue" where the final word is the actual base hue and
 *     the map (or CSS) recognizes it even though the full phrase doesn't.
 *  5. Grey fallback (colorSwatchMap.Default) — same as before, only
 *     reached when nothing above resolves.
 */
export function resolveColorSwatch(
  name: string | null | undefined,
  /**
   * The merchant's own hex for this colour, from their palette
   * (product_colors, surfaced as `optionSwatches` on each attribute).
   *
   * When present it wins outright: it is an answer rather than a guess,
   * and it is the whole point of letting merchants define their own
   * colours. Everything below stays as the fallback for products nobody
   * has mapped to a palette entry yet.
   */
  storedHex?: string | null,
  /**
   * Gates the CSS-keyword steps (3 and 4 below) — pass `useHydrated()`
   * from the caller. Left `false` (the default), those steps never run,
   * so the result is identical during SSR and the first client render;
   * flip it to `true` once past hydration to pick up the wider CSS
   * keyword coverage. A caller that renders this value must pass it —
   * see the warning on cssRecognizesColor for why.
   */
  allowCssKeywords = false,
): string {
  if (storedHex && /^#[0-9a-fA-F]{6}$/.test(storedHex)) return storedHex;
  if (!name) return colorSwatchMap.Default;

  const key = normalize(name);
  if (colorSwatchMap[key]) return colorSwatchMap[key];

  const stripped = normalize(stripQualifiers(key));
  if (stripped !== key && colorSwatchMap[stripped]) {
    return colorSwatchMap[stripped];
  }

  if (allowCssKeywords) {
    if (cssRecognizesColor(name)) return name;
    if (cssRecognizesColor(stripped)) return stripped;
  }

  const words = stripped.split(/\s+/);
  const lastWord = words[words.length - 1];
  if (lastWord && lastWord !== stripped) {
    if (colorSwatchMap[lastWord]) return colorSwatchMap[lastWord];
    if (allowCssKeywords && cssRecognizesColor(lastWord)) return lastWord;
  }

  return colorSwatchMap.Default;
}

/**
 * Look up a merchant's palette hex for one option value.
 *
 * Case-insensitive, because the value stored on the option and the name
 * on the palette entry are the same string but nothing guarantees the
 * casing survives an import untouched.
 */
export function findSwatchHex(
  swatches: { value: string; hex: string }[] | undefined,
  value: string | null | undefined,
): string | undefined {
  if (!swatches?.length || !value) return undefined;
  const target = value.trim().toLowerCase();
  return swatches.find((s) => s.value.trim().toLowerCase() === target)?.hex;
}
