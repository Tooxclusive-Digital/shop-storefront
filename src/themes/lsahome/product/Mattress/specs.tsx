"use client";

import type { Product } from "@/features/Products/types/products";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";
import { groupTitle } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cn } from "@/lib/utils";
import type { MattressSize } from "./mattress-sizes";
import { band, heading, PhoneFold } from "./parts";
import type { MattressWords } from "./words";

/** The top as it's stitched: dimpled, or in waves. */
function Quilting({ kind }: { kind: "tufts" | "waves" }) {
  return (
    <svg aria-hidden className="absolute inset-0 size-full">
      <defs>
        {kind === "tufts" ? (
          <>
            <radialGradient id="tuft">
              <stop offset="0" stopColor="#C9CED6" />
              <stop offset=".22" stopColor="#DDE1E7" />
              <stop offset="1" stopColor="#FDFDFD" />
            </radialGradient>
            <pattern
              id="quilting"
              width="54"
              height="54"
              patternUnits="userSpaceOnUse"
              x="6"
              y="8"
            >
              <circle cx="27" cy="27" r="19" fill="url(#tuft)" />
              <circle cx="27" cy="27" r="2.6" fill="#B4BBC6" />
            </pattern>
          </>
        ) : (
          <pattern
            id="quilting"
            width="96"
            height="46"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 12C16-4 32-4 48 12S80 28 96 12M0 35C16 19 32 19 48 35S80 51 96 35"
              fill="none"
              stroke="#D3D8DF"
              strokeWidth="2.2"
            />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill="url(#quilting)" />
    </svg>
  );
}

const TICKS =
  "repeating-linear-gradient(90deg, currentColor 0 1.3px, transparent 1.3px calc(var(--cm) * 5))";

/** The bed in the size picked, to scale, under a tape in centimetres. */
function BedToScale({
  size,
  quilting,
  tallest,
}: {
  size: MattressSize;
  quilting: "tufts" | "waves";
  /** The longest of every size, so the box doesn't jump between them. */
  tallest: number;
}) {
  const { width, length } = size;
  if (!width || !length) return null;
  const cm = (n: number) => `calc(var(--cm) * ${n})`;
  const move =
    "duration-600 ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none";
  return (
    <div className="grid place-items-center rounded-[3px] bg-(--sand) px-6 py-10 [--cm:min(.33vw,1.35px)] md:[--cm:min(.15vw,2.25px)]">
      <div
        className="flex flex-col justify-center"
        style={{ minHeight: `calc(var(--cm) * ${tallest} + 90px)` }}
      >
        <div className={cn("mx-auto transition-[width]", move)} style={{ width: cm(width) }}>
          <div
            aria-hidden
            className="relative mb-3.5 h-6.5 overflow-hidden rounded-[2px] bg-(--tape) bg-size-[100%_6px] bg-no-repeat"
            style={{ backgroundImage: TICKS }}
          >
            {[20, 40, 60, 80, 100, 120, 140, 160, 180, 200]
              .filter((c) => c < width - 7)
              .map((c) => (
                <span
                  key={c}
                  className="absolute bottom-0.5 w-7 -translate-x-1/2 text-center text-[11px] leading-[1.2] font-bold max-md:text-[9px]"
                  style={{ left: cm(c) }}
                >
                  {c}
                </span>
              ))}
          </div>
          <div
            className={cn(
              "relative overflow-hidden rounded-[18px] bg-[#FDFDFD] shadow-[0_26px_46px_-16px_rgb(13_46_33/.42),0_4px_12px_rgb(13_46_33/.14),inset_0_0_0_5px_#E8EAEE,inset_0_0_0_6.5px_#fff,inset_0_0_0_8px_#DDE1E6] transition-[height]",
              move,
            )}
            style={{ height: cm(length) }}
          >
            <Quilting kind={quilting} />
          </div>
        </div>
        <p aria-live="polite" className="mt-5.5 text-center font-semibold">
          {size.name}: {width} cm wide, {length} cm long
        </p>
      </div>
    </div>
  );
}

/** Every size with its measurements, price and stock, then the facts. */
export function MattressSpecs({
  product,
  page,
  words,
  sizes,
  size,
  onSize,
  priceOf,
}: {
  product: Product;
  page: MattressPageV1;
  words: MattressWords["specs"];
  sizes: MattressSize[];
  size: MattressSize | null;
  onSize: (size: MattressSize) => void;
  priceOf: (price: number) => string;
}) {
  const { canSee } = useCanSeePrice();
  const measured = sizes.some((s) => s.width);
  const rows = [
    ...(page.specs ?? []),
    // What the shop keeps on the product itself. A list numbered 1, 2, 3
    // goes by the name of its group.
    ...(product.specs ?? []).flatMap((g) =>
      g.items.map((i) => ({
        label: /^\d+$/.test(i.label) ? groupTitle(g.group) : i.label,
        value: i.unit ? `${i.value} ${i.unit}` : i.value,
      })),
    ),
  ];
  const cell = "h-11 px-2.5 text-left whitespace-nowrap";

  return (
    <section id="specs" className={cn(band, "bg-background")}>
      <h2 className={heading}>{words?.heading ?? "Specifications"}</h2>
      {words?.description ? (
        <p className="mt-3.5 text-muted-foreground">{words.description}</p>
      ) : null}

      {sizes.length ? (
        <div
          className={cn(
            "mt-[clamp(28px,3vw,46px)] grid gap-x-[clamp(32px,5vw,80px)] gap-y-4",
            size?.width && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
          )}
        >
          {size ? (
            <BedToScale
              size={size}
              quilting={page.quilting ?? "tufts"}
              tallest={Math.max(...sizes.map((s) => s.length ?? 0))}
            />
          ) : null}
          <PhoneFold
            title={`All ${sizes.length} sizes${canSee ? " and prices" : ""}`}
            titleClassName="border-b border-border"
            className="min-w-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 tabular-nums">
                <thead>
                  <tr className="text-sm text-muted-foreground *:border-b *:border-border">
                    <th scope="col" className={cn(cell, "h-9 font-normal")}>
                      Size
                    </th>
                    {measured ? (
                      <>
                        <th scope="col" className={cn(cell, "h-9 font-normal")}>
                          In cm
                        </th>
                        <th scope="col" className={cn(cell, "h-9 font-normal")}>
                          In feet
                        </th>
                      </>
                    ) : null}
                    {canSee ? (
                      <th scope="col" className={cn(cell, "h-9 font-normal")}>
                        Price
                      </th>
                    ) : null}
                    <td className={cn(cell, "h-9")} />
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((s) => {
                    const on = s.value === size?.value;
                    return (
                      <tr
                        key={s.value}
                        className={cn(
                          "transition-colors *:border-b *:border-border last:*:border-b-0",
                          on && "bg-primary text-primary-foreground",
                        )}
                      >
                        <th scope="row" className={cn(cell, "py-0")}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => onSize(s)}
                            className="min-h-11 w-full cursor-pointer text-left font-semibold underline-offset-4 hover:underline"
                          >
                            {s.name}
                          </button>
                        </th>
                        {measured ? (
                          <>
                            <td className={cell}>
                              {s.width ? `${s.width} × ${s.length}` : ""}
                            </td>
                            <td className={cell}>{s.feet}</td>
                          </>
                        ) : null}
                        {canSee ? (
                          <td className={cell}>
                            {s.price ? priceOf(s.price) : ""}
                          </td>
                        ) : null}
                        <td
                          className={cn(
                            cell,
                            !s.inStock && !on && "text-muted-foreground",
                          )}
                        >
                          {!s.inStock
                            ? "Sold out"
                            : s.left !== null && s.left <= 3
                              ? `${s.left} left`
                              : "In stock"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PhoneFold>
        </div>
      ) : null}

      {rows.length ? (
        <PhoneFold
          title="Cover, care, warranty and delivery"
          className="md:mt-[clamp(28px,3vw,44px)]"
        >
          <dl className="gap-x-[clamp(32px,5vw,80px)] md:grid md:grid-cols-2">
            {rows.map((r, i) => (
              <div
                key={i}
                className="grid grid-cols-[104px_minmax(0,1fr)] gap-4 border-t border-border py-3 md:grid-cols-[150px_minmax(0,1fr)]"
              >
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </PhoneFold>
      ) : null}
    </section>
  );
}
