import type { PolicyDocumentV1 } from "@/config/types/pages/Policies/policies.types";
import type { StorefrontConfigV1 } from "@/config/types/types";
import {
  refundPolicyHtml,
  privacyPolicyHtml,
  termsOfServiceHtml,
  termsOfServiceSections14to20,
} from "../config/policies";

export type PolicyKey = "refund" | "privacy" | "terms";

const DEFAULTS: Record<PolicyKey, { title: string; sections: string[] }> = {
  refund: { title: "Refund Policy", sections: refundPolicyHtml },
  privacy: { title: "Privacy Policy", sections: privacyPolicyHtml },
  terms: {
    title: "Terms of Service",
    // Authored as two arrays; the page has always rendered them joined.
    sections: [...termsOfServiceHtml, ...termsOfServiceSections14to20],
  },
};

/**
 * Values substituted into {{placeholders}} in the default copy, taken
 * from the store's own config so a tenant that never customises the
 * wording still gets its own details on its legal pages.
 */
function tokensFor(config?: StorefrontConfigV1) {
  const explicit = config?.pages?.policies?.tokens;

  return {
    storeName: explicit?.storeName ?? config?.store?.name ?? "",
    supportEmail: explicit?.supportEmail ?? "",
    storeAddress: explicit?.storeAddress ?? "",
  };
}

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

function fill(html: string, tokens: Record<string, string>) {
  return html.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const value = tokens[key];
    // An unresolved placeholder is left visible rather than blanked — a
    // missing value should be caught in review, not silently produce
    // "contact us at ." in a legal document.
    return value ? value : match;
  });
}

/**
 * The policy document to render: the store's own if configured, otherwise
 * the shared default with this store's details substituted in.
 */
export function resolvePolicyContent(
  key: PolicyKey,
  config?: StorefrontConfigV1,
): PolicyDocumentV1 & { title: string } {
  const configured = config?.pages?.policies?.[key];
  const fallback = DEFAULTS[key];
  const tokens = tokensFor(config);

  const sections = configured?.sections?.length
    ? configured.sections
    : fallback.sections;

  return {
    title: configured?.title ?? fallback.title,
    description: configured?.description,
    sections: sections.map((s) => fill(s, tokens)),
  };
}
