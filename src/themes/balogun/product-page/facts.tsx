import type { Product } from "@/features/Products/types/products";

type Fact = { key: string; label: string; value: string };

/**
 * The product's first few facts, for beside its photo, and the groups they
 * show in full, so the details don't say them again. A mattress's layers
 * are a list with an order of its own and stay together.
 */
export function factsOf(product: Product, most = 6) {
  const facts: Fact[] = [];
  const covered = new Set<string | null>();
  for (const { group, items } of product.specs ?? []) {
    if (group === "layers" || !items?.length) continue;
    if (facts.length + items.length <= most) covered.add(group);
    for (const i of items.slice(0, most - facts.length))
      facts.push({
        key: `${group ?? ""}-${i.key}`,
        label: i.label,
        value: i.unit ? `${i.value} ${i.unit}` : i.value,
      });
  }
  // The drawing goes with the numbers.
  if (product.dimensions_image?.src) covered.delete("dimensions");
  return { facts, covered };
}

/** "At a glance": what it is made of, how it fits, how to look after it. */
export function Facts({ facts }: { facts: Fact[] }) {
  if (!facts.length) return null;
  return (
    <>
      <h2 className="mt-[22px] mb-2.5 text-[20px] font-bold lg:mt-[26px] lg:text-[18px]">
        At a glance
      </h2>
      <dl className="border-b border-border">
        {facts.map((f) => (
          <div
            key={f.key}
            className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-t border-border py-2.5"
          >
            <dt className="text-muted-foreground">{f.label}</dt>
            <dd className="font-semibold [overflow-wrap:anywhere]">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
