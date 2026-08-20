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
  const contactLines = config?.footer?.contacts?.lines ?? [];

  return {
    storeName: explicit?.storeName ?? config?.store?.name ?? "our store",
    // Falls back to a footer line containing an @, for stores that list
    // one there and have not configured tokens.
    supportEmail:
      explicit?.supportEmail ?? contactLines.find((l) => l.includes("@")) ?? "",
    // A street line: has a comma and no long run of digits, which would
    // make it a phone number.
    storeAddress:
      explicit?.storeAddress ??
      contactLines.find((l) => l.includes(",") && !/\+?\d{7,}/.test(l)) ??
      "",
  };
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
