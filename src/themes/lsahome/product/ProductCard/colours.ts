/** Shades a shopper would call by one name, and the dot that stands for them. */
export type Family = { key: string; label: string; hex: string };

const LIST: (Family & { words: string })[] = [
  {
    key: "whites",
    label: "Whites",
    hex: "#FAFAF7",
    words: "white ivory cream linen ecru natural oats",
  },
  {
    key: "browns",
    label: "Browns",
    hex: "#A07F62",
    words:
      "brown beige nude champagne dune latte mushroom taupe mocha bronze espresso coffee stone tan camel",
  },
  {
    key: "yellows",
    label: "Yellows",
    hex: "#E3B33A",
    words: "yellow butter mustard gold brass",
  },
  {
    key: "oranges",
    label: "Oranges",
    hex: "#D2692B",
    words: "orange copper rust apricot terracotta",
  },
  {
    key: "reds",
    label: "Reds",
    hex: "#A32A33",
    words: "red brick wine rosewood burgundy bordeaux maroon crimson sangria",
  },
  {
    key: "pinks",
    label: "Pinks",
    hex: "#DDA0A6",
    words: "pink blush rose coral fuchsia fuschia",
  },
  {
    key: "purples",
    label: "Purples",
    hex: "#5B4289",
    words: "purple lavender lilac plum eggplant violet",
  },
  {
    key: "blues",
    label: "Blues",
    hex: "#2F5490",
    words: "blue navy turquoise",
  },
  {
    key: "greens",
    label: "Greens",
    hex: "#4F7453",
    words: "green sage seafoam lime teal mint moss olive emerald jade mineral",
  },
  {
    key: "greys",
    label: "Greys & black",
    hex: "#6E7175",
    words:
      "grey gray silver pewter charcoal slate asphalt steel anthracite black",
  },
];

export const FAMILIES: Family[] = LIST;

const BY_WORD = new Map(
  LIST.flatMap((f) => f.words.split(" ").map((word) => [word, f.key])),
);

/** Colours only a screen can show, and the nearest a cloth comes to them. */
const CLOTH: Record<string, string> = {
  "#ff0000": "#B3202C",
  "#ffa500": "#DE6A24",
  "#ffff00": "#E6B22E",
  "#00ff00": "#A9B35A",
  "#008000": "#3F6A42",
  "#0000ff": "#2F5490",
  "#ffc0cb": "#E3A9B3",
};

export const asCloth = (hex: string) => CLOTH[hex.toLowerCase()] ?? hex;

/** Which family a colour looks like, for a name that doesn't say. */
function familyOfHex(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 510;
  const strength =
    max === min ? 0 : (max - min) / 255 / (1 - Math.abs(2 * light - 1));
  if (light > 0.9) return "whites";
  if (max - min < 20) return "greys";

  const turn =
    max === r
      ? ((g - b) / (max - min) + 6) % 6
      : max === g
        ? (b - r) / (max - min) + 2
        : (r - g) / (max - min) + 4;
  const hue = turn * 60;
  if (hue < 15 || hue >= 345) return light > 0.65 ? "pinks" : "reds";
  if (hue < 45) return strength < 0.6 || light < 0.35 ? "browns" : "oranges";
  if (hue < 70) return strength < 0.35 ? "browns" : "yellows";
  if (hue < 170) return "greens";
  if (hue < 255) return "blues";
  return hue < 300 ? "purples" : "pinks";
}

/**
 * The families a colour belongs to, from its name: "Rose Grey" is a pink
 * and "Black / Natural" is two. A name that says nothing, "Grace Garden",
 * goes by its colour, and one with neither, "Galaxy", belongs to none.
 */
export function familiesOf(name: string, hex?: string | null): string[] {
  const named = name
    .toLowerCase()
    .split("/")
    .flatMap((part) => {
      const word = part.split(/[^a-z]+/).find((w) => BY_WORD.has(w));
      return word ? [BY_WORD.get(word)!] : [];
    });
  if (named.length) return [...new Set(named)];
  return hex && /^#[0-9a-f]{6}$/i.test(hex) ? [familyOfHex(hex)] : [];
}
