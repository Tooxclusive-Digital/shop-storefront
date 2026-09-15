import { ProductSectionV1 } from "./product-sections.types";

/**
 * Per-product page sections, keyed by slug.
 *
 * Keyed by slug rather than category on purpose: a category rule would
 * silently apply to anything merchandised into it, and matching on
 * category names is the inference this codebase has been moving away
 * from. A slug is explicit — a product gets extra sections because
 * someone wrote them for it.
 *
 * Products with no entry render exactly as they do today.
 */
export type ProductPageConfigV1 = {
  version: 1;
  bySlug?: Record<string, { sections: ProductSectionV1[] }>;
};
