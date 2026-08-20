/**
 * Legal pages — refund, privacy, terms.
 *
 * These live in config rather than in code because they are per-tenant by
 * nature: each carries a store's own legal entity name, support address
 * and contact email. Shipping one hardcoded copy meant every non-LSA
 * storefront served LSA's company name, support email and Lagos address
 * on its own legal pages.
 *
 * `sections` are HTML fragments rendered in order, matching how the
 * content was already authored. Any {{placeholder}} in them is filled at
 * render time from the store's own config (see resolvePolicyContent), so
 * a tenant that never customises the wording still gets its own details.
 */

export type PolicyDocumentV1 = {
  /** Overrides the default heading; also used for the page title. */
  title?: string;
  /** Shown as the page's meta description. */
  description?: string;
  /** HTML fragments, rendered in order. */
  sections: string[];
};

export type PoliciesPageConfigV1 = {
  version?: number;

  /**
   * Values substituted into {{placeholders}} in the default copy.
   *
   * Explicit rather than inferred from footer.contacts: a support email
   * for legal notices is not necessarily the one shown in a footer, and
   * several stores list no email there at all.
   */
  tokens?: {
    storeName?: string;
    supportEmail?: string;
    storeAddress?: string;
  };
  refund?: PolicyDocumentV1;
  privacy?: PolicyDocumentV1;
  terms?: PolicyDocumentV1;
};
