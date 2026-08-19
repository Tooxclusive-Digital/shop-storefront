import type { GuideEntryV1 } from "@/config/types/pages/Guides/guides.types";

/**
 * Picks the size guide to offer on a product page.
 *
 * Scores each guide's `appliesTo` tokens against the product's category
 * names and its own name, and returns the highest scorer. Guides without
 * `appliesTo`, or without sections to render, are never candidates.
 */
export function resolveProductGuide(
  product: {
    name?: string | null;
    categories?: { name?: string | null; slug?: string | null }[] | null;
  },
  entries: GuideEntryV1[] | undefined,
): GuideEntryV1 | null {
  if (!entries?.length) return null;

  const categoryText = (product.categories ?? [])
    .flatMap((c) => [c?.name, c?.slug])
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const nameText = (product.name ?? "").toLowerCase();

  const candidates = entries.filter(
    (e) => e.appliesTo?.length && e.sections?.length,
  );

  // Whole-word matching, not substring: a bare `includes` let the token
  // "bath" match "Bathroom Accessories", so a shower caddy offered a
  // towel size guide. The optional trailing "s" covers plurals without
  // reopening that hole — a broader \w* would match "bathroom" again.

  /**
   * Length of the longest token that matched, or 0 for no match.
   *
   * Ranking on the matched token rather than on guide order or token
   * count is what makes overlapping guides resolve sensibly: a category
   * of "Duvets + Pillows" matches both the pillow chart ("pillow") and
   * the duvet chart ("duvet"), and for a duvet cover the longer, more
   * specific "duvet cover" token is the one that should win.
   */
  const tokenHits = (haystack: string, token: string) => {
    const t = token.toLowerCase().trim();
    if (!t) return false;
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}s?\\b`).test(haystack);
  };

  const matchesAny = (haystack: string, tokens: string[]) =>
    tokens.some((t) => tokenHits(haystack, t));

  const score = (haystack: string, e: GuideEntryV1) =>
    (e.appliesTo ?? []).reduce((best, token) => {
      const t = token.toLowerCase().trim();
      return tokenHits(haystack, t) && t.length > best ? t.length : best;
    }, 0);

  // Category and name are scored together, with the name weighted lower.
  //
  // Category alone is not enough: a category like "Duvets + Pillows"
  // matches the duvet and pillow charts equally, and only the product
  // name says which one the shopper is looking at. Name alone is not
  // enough either — it can coincidentally contain a word like "king".
  // Adding a fraction of the name score breaks the tie without letting
  // the name override a clear category signal.
  let winner: GuideEntryV1 | null = null;
  let winningScore = 0;

  for (const e of candidates) {
    // An exclusion anywhere in the category or name vetoes the guide
    // outright, however well its appliesTo tokens scored.
    if (
      e.excludes?.length &&
      (matchesAny(categoryText, e.excludes) || matchesAny(nameText, e.excludes))
    ) {
      continue;
    }

    const combined = score(categoryText, e) + score(nameText, e) * 0.5;
    if (combined > winningScore) {
      winningScore = combined;
      winner = e;
    }
  }

  if (winner) return winner;

  // Nothing matched — hand the product to the catch-all guide if one is
  // configured. Better a shopper reaches every chart than no chart at
  // all, and the combined guide covers each category LSA publishes.
  return (
    entries.find((e) => e.isFallback && e.sections?.length) ?? null
  );
}
