/**
 * Which products can carry a monogram.
 *
 * Only the linens you handle — towels, robes, pillowcases. Bedding sets, duvet
 * covers, bath mats and rugs are deliberately excluded.
 *
 * Demo-grade matching on category slug/name then product name. A real
 * implementation should key off an explicit per-product flag set by the
 * merchant rather than string matching, but this is accurate against the
 * current catalogue and keeps the guide link off products that can't take one.
 */
export type MonogramProductKind = "towel" | "robe" | "pillowcase";

export function resolveMonogramKind(product: {
  name?: string | null;
  categories?: { name?: string | null; slug?: string | null }[] | null;
}): MonogramProductKind | null {
  const haystack = [
    ...(product.categories ?? []).flatMap((c) => [c?.slug, c?.name]),
    product.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  // Order matters: a robe should not be shadowed by a generic "towel" mention
  // in a category breadcrumb. Note "bathrobe" has no word boundary before
  // "robe", so these match a suffix rather than \brobe\b — matching on \b
  // silently excluded every LSA bathrobe.
  if (/robes?\b/.test(haystack)) return "robe";
  if (/pillow\s?cases?\b/.test(haystack)) return "pillowcase";
  if (/towels?\b/.test(haystack)) return "towel";

  // Bath mats, rugs, caddies and bedding fall through.
  return null;
}

/** Human label for the product kind, used in the PDP prompt. */
export const MONOGRAM_KIND_LABEL: Record<MonogramProductKind, string> = {
  towel: "towel",
  robe: "robe",
  pillowcase: "pillowcase",
};
