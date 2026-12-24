import type { Product } from "@/features/Products/types/products";
import { lastingOf, scentNotesOf, type Lasting } from "../facts/scent";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A bar from the day it's opened to a round number past the end. */
export function LastingBar({ lasting }: { lasting: Lasting }) {
  const step = lasting.unit === "months" ? 1 : 10;
  const least = lasting.unit === "months" ? 6 : 80;
  const end = Math.max(least, Math.ceil((lasting.to + 1) / (step * 2)) * step * 2);
  const ticks = end / step;
  return (
    <div aria-hidden>
      <div
        className="relative h-8.5 overflow-hidden rounded-[2px] bg-foreground/8"
      >
        <span
          className="absolute inset-y-0 left-0 bg-(--tape)"
          style={{ width: `${(lasting.from / end) * 100}%` }}
        />
        {/* Between "at least" and "at most", hatched. */}
        <span
          className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,var(--tape)_0_5px,transparent_5px_9px)]"
          style={{
            left: `${(lasting.from / end) * 100}%`,
            width: `${((lasting.to - lasting.from) / end) * 100}%`,
          }}
        />
        <span
          className="absolute inset-x-0 top-0 h-2.5"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, transparent 0 calc(100% / ${ticks} - 1.2px), var(--color-foreground) calc(100% / ${ticks} - 1.2px) calc(100% / ${ticks}))`,
          }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[12.5px] text-muted-foreground">
        <span>{lasting.unit === "months" ? "Opened" : "First lit"}</span>
        <span>
          {end} {lasting.unit}
        </span>
      </div>
    </div>
  );
}

/** What a candle or diffuser smells of and how long it lasts, if said. */
export function ScentFacts({
  product,
  size,
}: {
  product: Product;
  size?: string | null;
}) {
  const tiers = scentNotesOf(product);
  const lasting = lastingOf(product, size);
  if (!tiers.length && !lasting) return null;

  return (
    <div className="space-y-5.5">
      {tiers.length ? (
        <div>
          <p className="font-semibold">Smells of</p>
          {tiers.map((tier) => (
            <div
              key={tier.label ?? "all"}
              className="mt-2 flex items-baseline gap-4"
            >
              {tier.label ? (
                <span className="w-12 shrink-0 text-sm text-muted-foreground">
                  {tier.label}
                </span>
              ) : null}
              <ul className="flex flex-wrap gap-x-4.5 gap-y-1 font-heading text-[23px] leading-[1.2] font-semibold md:text-[25px]">
                {tier.notes.map((note) => (
                  <li key={note}>{capital(note)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
      {lasting ? (
        <div>
          <p className="mb-4 font-semibold">Lasts {lasting.text}</p>
          <LastingBar lasting={lasting} />
        </div>
      ) : null}
    </div>
  );
}
