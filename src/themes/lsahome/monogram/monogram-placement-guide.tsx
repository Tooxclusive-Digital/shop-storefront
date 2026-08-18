import type { MonogramPageConfigV1 } from "@/config/types/pages/Monogram/monogram-page.types";

type PlacementGuide = NonNullable<MonogramPageConfigV1["placementGuide"]>;

/**
 * Size and position, per product — the reference a customer checks before
 * ordering ("how big is a monogram on a hand towel, and where does it sit?").
 *
 * Built as a real table rather than prose because that is how it gets used:
 * scanned for one row, not read through. Products with a size split (King vs
 * Standard) group under one heading so the variants read as related.
 *
 * Renders nothing until LSA's own measurements are confirmed — invented
 * centimetre figures in a table look more authoritative than anywhere else on
 * the page, which is exactly why they must not be guessed.
 */
export function MonogramPlacementGuide({
  placementGuide,
}: {
  placementGuide: PlacementGuide;
}) {
  const products = placementGuide.products ?? [];
  if (!products.length) return null;

  // Group variants (King / Standard / Euro) under their product name.
  const grouped = products.reduce<{ product: string; rows: typeof products }[]>(
    (acc, p) => {
      const existing = acc.find((g) => g.product === p.product);
      if (existing) existing.rows.push(p);
      else acc.push({ product: p.product, rows: [p] });
      return acc;
    },
    [],
  );

  return (
    <div className="mt-10 md:mt-14">
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[34rem] border-collapse text-left">
          <caption className="sr-only">
            Monogram size and position by product
          </caption>
          <thead>
            <tr className="bg-muted">
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:px-6"
              >
                Product
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:px-6"
              >
                Size
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:px-6"
              >
                Position
              </th>
            </tr>
          </thead>

          {grouped.map((group) => (
            <tbody
              key={group.product}
              className="border-t border-border align-top"
            >
              {group.rows.map((row, ri) =>
                row.options.map((opt, oi) => {
                  const firstOfProduct = ri === 0 && oi === 0;
                  const firstOfVariant = oi === 0;

                  return (
                    <tr
                      key={`${row.id}-${opt.size}-${opt.position}`}
                      className="border-t border-border/60 first:border-t-0"
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 text-base font-normal md:px-6"
                      >
                        {firstOfProduct ? (
                          <span className="font-heading font-semibold text-foreground">
                            {group.product}
                          </span>
                        ) : null}
                        {firstOfVariant && row.variant ? (
                          <span
                            className={`block text-base text-muted-foreground ${
                              firstOfProduct ? "mt-0.5" : ""
                            }`}
                          >
                            {row.variant}
                          </span>
                        ) : null}
                      </th>
                      <td className="whitespace-nowrap px-4 py-3 text-base font-medium tabular-nums text-foreground md:px-6">
                        {opt.size}
                      </td>
                      <td className="px-4 py-3 text-base text-muted-foreground md:px-6">
                        {opt.position}
                      </td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          ))}
        </table>
      </div>

      {placementGuide.note ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {placementGuide.note}
        </p>
      ) : null}
    </div>
  );
}
