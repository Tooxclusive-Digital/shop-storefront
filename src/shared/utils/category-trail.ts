type TrailCategory = {
  id: string | number;
  parentId: string | null;
};

/**
 * The categories a product's breadcrumb walks through: its most specific
 * category, with that category's parents above it as far as the
 * product's own categories go — Bath Linen › Towels, not just Bath Linen.
 *
 * The API lists a product's categories parent first, so taking the first
 * one named the parent and dropped the child the shopper actually
 * browsed. Unrelated extras (a Bestsellers tag) have no parent among the
 * product's categories, so the longest chain wins over them.
 */
export function productCategoryTrail<T extends TrailCategory>(
  categories: T[] | null | undefined,
): T[] {
  const cats = categories ?? [];
  const byId = new Map(cats.map((c) => [String(c.id), c]));

  const chainFor = (leaf: T) => {
    const chain: T[] = [];
    const seen = new Set<string>();
    for (
      let c: T | undefined = leaf;
      c && !seen.has(String(c.id));
      c = c.parentId ? byId.get(c.parentId) : undefined
    ) {
      seen.add(String(c.id));
      chain.unshift(c);
    }
    return chain;
  };

  let best: T[] = [];
  for (const c of cats) {
    const chain = chainFor(c);
    if (chain.length > best.length) best = chain;
  }
  return best;
}
