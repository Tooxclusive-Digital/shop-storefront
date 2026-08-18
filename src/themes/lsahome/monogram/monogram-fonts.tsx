/**
 * Real display faces for the monogram letterforms.
 *
 * The letterforms ARE the product on this page, so they can't be left to
 * system fonts: "Snell Roundhand" and "Didot" exist on macOS and essentially
 * nowhere else, so on Windows and Android every style silently fell back to
 * the same serif and the picker looked broken.
 *
 * These four are loaded from Google Fonts, so every visitor sees the same
 * letterforms. Chosen for how they behave as MONOGRAMS specifically — at
 * large sizes, in two or three capitals — not as body text:
 *
 *  - Cormorant Garamond  high-contrast old-style serif; the classic
 *                        engraved-monogram look, and already lsahome's
 *                        heading face, so it ties to the brand
 *  - Pinyon Script       formal English roundhand — the copperplate style
 *                        used on invitations and traditional linen marks
 *  - Cinzel              carved Roman capitals; caps-only by design, which
 *                        is exactly what a block monogram is
 *  - Italiana            very high-contrast Didone; tight, elegant, works
 *                        for overlapped/interlocking initials
 */
const MONOGRAM_FONT_FAMILIES = [
  "Cormorant Garamond:wght@400;500;600",
  "Pinyon Script",
  "Cinzel:wght@400;500;600",
  "Italiana",
];

/**
 * Loaded per-page rather than site-wide: four display faces are dead weight
 * on every other route. Next dedupes identical <link> tags, and
 * Cormorant Garamond is already the store's heading font so it is usually
 * warm in cache.
 */
export function MonogramFonts() {
  const href = `https://fonts.googleapis.com/css2?${MONOGRAM_FONT_FAMILIES.map(
    (f) => `family=${f.replace(/ /g, "+")}`,
  ).join("&")}&display=swap`;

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
