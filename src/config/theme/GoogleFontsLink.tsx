import type { ThemeConfigV1 } from "../types/theme-types";

// Fonts self-hosted via next/font/local in layout.tsx — never fetch these
// from the CDN even if a store's config happens to name one.
const BUILT_IN_FONTS = new Set(["montserrat", "dosis"]);

// Generic/system family names that never resolve to a Google Font.
const SYSTEM_FONTS = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "georgia",
  "times",
  "times new roman",
  "arial",
  "helvetica",
  "helvetica neue",
  "courier",
  "courier new",
  "menlo",
  "monaco",
  "consolas",
  "segoe ui",
  "roboto",
  "-apple-system",
  "blinkmacsystemfont",
]);

/**
 * What to ask of a family beyond the five usual weights. Archivo is
 * variable, and Balogun sets its headings narrower and heavier.
 */
const AXES: Record<string, string> = {
  archivo: "wdth,wght@85..100,300..800",
};
const USUAL_AXES = "wght@300;400;500;600;700";

// Google picks the font format from the user agent; this one gets woff2,
// what every current browser uses. Without it the CSS names TTF files.
const WOFF2_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/**
 * Pulls the first (most-specific) family out of a CSS font-family stack
 * like `"Cormorant Garamond, Georgia, ui-serif, serif"` — that's the one
 * a store actually picked; everything after it is a generic/system
 * fallback, never something to fetch from Google Fonts.
 */
function extractGoogleFontFamily(stack?: string): string | null {
  if (!stack) return null;
  const first = stack
    .split(",")[0]
    ?.trim()
    .replace(/^['"]|['"]$/g, "");
  if (!first) return null;
  const key = first.toLowerCase();
  if (SYSTEM_FONTS.has(key) || BUILT_IN_FONTS.has(key)) return null;
  return first;
}

/**
 * Google's stylesheet for these families, fetched on the server and kept
 * for 30 days. Null when Google can't be reached in time.
 */
async function fetchGoogleFontsCss(href: string): Promise<string | null> {
  try {
    const res = await fetch(href, {
      headers: { "User-Agent": WOFF2_USER_AGENT },
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const css = await res.text();
    return css.includes("@font-face") ? css : null;
  } catch {
    return null;
  }
}

/**
 * One latin woff2 per family to preload: the upright face that covers
 * weight 400, else the family's first. Variable fonts serve every weight
 * from that one file; for the rest it is the body weight. Other subsets
 * and weights still load as the page uses them.
 */
function fontsToPreload(css: string, families: string[]): string[] {
  const picked = new Map<string, { url: string; regular: boolean }>();
  for (const m of css.matchAll(
    /\/\*\s*latin\s*\*\/\s*@font-face\s*\{([^}]*)\}/g,
  )) {
    const body = m[1];
    const family = /font-family:\s*'([^']+)'/.exec(body)?.[1];
    const style = /font-style:\s*(\w+)/.exec(body)?.[1];
    const url = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/.exec(
      body,
    )?.[1];
    if (!family || !url || style !== "normal" || !families.includes(family))
      continue;
    const weights = (/font-weight:\s*([\d ]+);/.exec(body)?.[1] ?? "")
      .trim()
      .split(/\s+/)
      .map(Number);
    const regular =
      weights.length === 2
        ? weights[0] <= 400 && 400 <= weights[1]
        : weights[0] === 400;
    const seen = picked.get(family);
    if (!seen || (regular && !seen.regular))
      picked.set(family, { url, regular });
  }
  return [...new Set([...picked.values()].map((p) => p.url))];
}

/**
 * Per-store custom fonts (e.g. Emilia Duncan's "Cormorant Garamond") come
 * from theme.fonts in the store's config, which can name any Google Font
 * at runtime — next/font/google can't do that (it needs the family
 * hardcoded at build time).
 *
 * Google's small stylesheet is written into the page rather than linked:
 * a linked one blocks the first paint until the browser has reached
 * fonts.googleapis.com and downloaded it (750 ms on LSA home's Lighthouse
 * run). The font files themselves still come from fonts.gstatic.com,
 * swapping in when ready (display=swap), and the body and heading files
 * are preloaded so they start straight away. If Google can't be reached
 * on the server, it falls back to the linked stylesheet.
 */
export async function GoogleFontsLink({
  theme,
  extraFamilies,
}: {
  theme?: ThemeConfigV1;
  /**
   * Additional Google families a specific page needs beyond the store's
   * sans/heading — e.g. the monogram guide's display letterforms, which are
   * page content rather than site chrome. Passed as raw family names
   * ("Cormorant Garamond"), not CSS stacks.
   */
  extraFamilies?: string[];
}) {
  const families = Array.from(
    new Set(
      [
        extractGoogleFontFamily(theme?.fonts?.sans),
        extractGoogleFontFamily(theme?.fonts?.heading),
        ...(extraFamilies ?? []).map((f) => extractGoogleFontFamily(f)),
      ].filter((f): f is string => !!f),
    ),
  );

  if (families.length === 0) return null;

  const familyParams = families
    .map(
      (f) =>
        `family=${encodeURIComponent(f)}:${AXES[f.toLowerCase()] ?? USUAL_AXES}`,
    )
    .join("&");

  const href = `https://fonts.googleapis.com/css2?${familyParams}&display=swap`;
  const css = await fetchGoogleFontsCss(href);

  if (!css) {
    return (
      <>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={href} />
      </>
    );
  }

  return (
    <>
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      {fontsToPreload(css, families).map((url) => (
        <link
          key={url}
          rel="preload"
          as="font"
          type="font/woff2"
          href={url}
          crossOrigin="anonymous"
        />
      ))}
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}
