import type { StorefrontConfigV1 } from "@/config/types/types";

export type PolicyKey = "refund" | "privacy" | "terms";

/**
 * True when a store can render the shared default copy safely — i.e. it
 * has supplied the details the copy needs.
 *
 * These were previously inferred from footer.contacts.lines, which is
 * free text: "Mon – Sat, 9am – 6pm" has a comma and no phone digits, so
 * it was picked up as a postal address and a privacy policy would tell
 * shoppers to post returns to a set of opening hours. serene's footer
 * lists info@lsahome.co, so it inherited LSA's support address, and
 * greysteed has no email at all and rendered a raw {{supportEmail}}.
 *
 * Guessing structured data out of display copy is not safe on a legal
 * page, so a store that has not configured tokens gets nothing rather
 * than something wrong.
 *
 * In a file of its own, away from the policies' wording, so a client
 * component can ask without downloading every policy.
 */
export function hasPolicyContent(
  key: PolicyKey,
  config?: StorefrontConfigV1,
): boolean {
  const doc = config?.pages?.policies?.[key];
  if (doc?.sections?.length) return true;

  const t = config?.pages?.policies?.tokens;
  return Boolean(t?.supportEmail && t?.storeName);
}
