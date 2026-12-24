"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/features/Products/types/products";
import type {
  MattressPageV1,
  MattressRangeV1,
} from "@/config/types/pages/Product/mattress-page.types";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { formatBoughtBy } from "@/features/reviews/ui/bought-by";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cn } from "@/lib/utils";
import { Feel } from "../../home/bed/feel";
import { button } from "../../home/bed/styles";
import { WovenLabel } from "../ProductDetails/bought-label";
import { sameSize, sizeStock, type MattressSize } from "./mattress-sizes";
import { band, heading, smallHeading } from "./parts";

export type MattressSide = {
  slug: string;
  page: MattressPageV1;
  /** Null until it has been fetched. */
  product: Product | null;
  sizes: MattressSize[];
};

const rated = (p: Product | null) => {
  if (!p) return "";
  const n = p.rating_count ?? 0;
  const score = n
    ? `${Number(p.average_rating).toFixed(1)} from ${n} ${n === 1 ? "review" : "reviews"}`
    : "";
  const bought = p.bought_by
    ? `bought by ${formatBoughtBy(p.bought_by)} customers`
    : "";
  const line = [score, bought].filter(Boolean).join(", ");
  return line.charAt(0).toUpperCase() + line.slice(1);
};

/**
 * This mattress beside the other, in one size, line by line. Saying what
 * matters most points at one of them and says why.
 */
export function MattressVersus({
  mine,
  other,
  range,
  size,
  onSize,
  priceOf,
  cartButton,
}: {
  mine: MattressSide;
  other: MattressSide;
  range: MattressRangeV1;
  size: MattressSize;
  onSize: (size: MattressSize) => void;
  priceOf: (price: number) => string;
  cartButton: AddToCartButtonProps;
}) {
  const { canSee } = useCanSeePrice();
  const [need, setNeed] = useState<number | null>(null);
  const sides = [mine, other];
  const at = sides.map((s) => sameSize(s.sizes, size.value));

  const needs = (range.compare?.needs ?? []).filter((n) => {
    if (!n.label?.trim()) return false;
    if (n.slug) return sides.some((s) => s.slug === n.slug);
    // Which costs less is only an answer once both prices are here.
    const [a, b] = [at[0]?.price, at[1]?.price];
    return canSee && !!a && !!b && a !== b;
  });
  const asked = need !== null ? (needs[need] ?? null) : null;
  const win = !asked
    ? null
    : asked.slug
      ? sides.findIndex((s) => s.slug === asked.slug)
      : at[0]!.price! < at[1]!.price!
        ? 0
        : 1;
  const why = () => {
    if (!asked || win === null) return "Pick one and we’ll point you to the right mattress.";
    const it = at[win];
    const reason = asked.slug
      ? (asked.text ?? "")
      : `It’s ${priceOf(Math.abs(at[0]!.price! - at[1]!.price!))} less than the ${sides[1 - win].page.name} in ${size.name}.`;
    return [reason, it && !it.inStock ? `${sizeStock(it, sides[win].sizes)}.` : ""]
      .filter(Boolean)
      .join(" ");
  };

  const cell = (i: number, className?: string) =>
    cn(
      "px-2 py-3.5 text-center transition-colors md:px-[clamp(14px,2.6vw,44px)]",
      win === i && "bg-[#F0E4DB]",
      className,
    );
  const row = "grid grid-cols-2 gap-x-3 md:grid-cols-[41fr_18fr_41fr] md:gap-x-0";
  const label =
    "text-muted-foreground max-md:order-first max-md:col-span-2 max-md:pt-3 text-center text-sm self-center";

  const labels = [
    ...new Set(sides.flatMap((s) => (s.page.facts ?? []).map((f) => f.label))),
  ];
  const lines: { label: string; of: (s: MattressSide) => React.ReactNode }[] = [
    {
      label: "Feels",
      of: (s) => (
        <>
          <Feel
            sink={s.page.feel.sink}
            label={s.page.feel.text}
            className="mx-auto mb-1.5 max-w-75"
          />
          {s.page.feel.text}
        </>
      ),
    },
    ...labels.map((l) => ({
      label: l,
      of: (s: MattressSide) =>
        s.page.facts?.find((f) => f.label === l)?.value ?? "Not listed",
    })),
    ...(sides.some((s) => rated(s.product))
      ? [{ label: "Rated", of: (s: MattressSide) => rated(s.product) || "No reviews yet" }]
      : []),
  ];

  return (
    <section id="compare" className={cn(band, "bg-(--sand)")}>
      <h2 className={heading}>
        {mine.page.name} or {other.page.name}?
      </h2>

      {needs.length ? (
        <div className="mt-[clamp(20px,2.2vw,34px)]">
          <p id="what-matters" className="font-semibold">
            {range.compare?.question ?? "What matters most to you?"}
          </p>
          <div
            role="group"
            aria-labelledby="what-matters"
            className="mt-3 flex flex-wrap gap-2.5"
          >
            {needs.map((n, i) => (
              <button
                key={n.label}
                type="button"
                aria-pressed={i === need}
                onClick={() => setNeed(i === need ? null : i)}
                className={cn(
                  "min-h-11.5 cursor-pointer rounded-xs border-[1.5px] border-foreground px-4.5 text-[15px] font-semibold transition-colors",
                  i === need
                    ? "bg-foreground text-background"
                    : "hover:bg-foreground/8",
                )}
              >
                {n.label}
              </button>
            ))}
          </div>
          <p
            aria-live="polite"
            className="mt-4.5 flex min-h-10 flex-wrap items-center gap-x-4.5 gap-y-2.5"
          >
            {win !== null ? (
              <WovenLabel>The {sides[win].page.name}</WovenLabel>
            ) : null}
            <span>{why()}</span>
          </p>
        </div>
      ) : null}

      <div className="mt-[clamp(20px,2.4vw,36px)]">
        <div className={row}>
          {sides.map((s, i) => {
            const own = at[i];
            return (
              <div
                key={s.slug}
                className={cell(i, cn("px-0! pt-0!", i === 1 && "md:col-start-3"))}
              >
                {s.page.closeUp ? (
                  <div className="relative mb-4.5 aspect-[5/3] overflow-hidden rounded-[3px] md:aspect-[5/2.05]">
                    <Image
                      src={s.page.closeUp.src}
                      alt={s.page.closeUp.alt ?? ""}
                      fill
                      sizes="(min-width: 768px) 40vw, 50vw"
                      className="object-cover object-[50%_62%]"
                    />
                  </div>
                ) : null}
                <h3 className={smallHeading}>{s.page.name}</h3>
                {canSee ? (
                  <p className="mt-1 text-lg leading-[1.3] font-bold tracking-[-0.015em] md:text-xl">
                    {own?.price ? priceOf(own.price) : <>&nbsp;</>}
                  </p>
                ) : null}
                <p className="min-h-6.5 px-2 text-sm text-muted-foreground">
                  {own
                    ? sizeStock(own, s.sizes)
                    : s.product
                      ? `Not made in ${size.name}`
                      : ""}
                </p>
              </div>
            );
          })}
          <label className="self-end pb-5.5 text-center text-sm text-muted-foreground max-md:col-span-2 max-md:text-left md:col-start-2 md:row-start-1 md:px-2">
            Size
            <select
              value={size.value}
              onChange={(e) => {
                const to = mine.sizes.find((x) => x.value === e.target.value);
                if (to) onSize(to);
              }}
              className="mt-1.5 block h-12 w-full cursor-pointer rounded-xs border-[1.5px] border-foreground bg-background px-2.5 text-base font-semibold text-foreground"
            >
              {mine.sizes.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {lines.map((l) => (
          <div key={l.label} className={cn(row, "max-md:border-t max-md:border-foreground/15")}>
            <div className={cell(0, "content-center md:border-t md:border-foreground/15")}>
              <span className="sr-only">{mine.page.name}: </span>
              {l.of(mine)}
            </div>
            <p className={label}>{l.label}</p>
            <div className={cell(1, "content-center md:border-t md:border-foreground/15")}>
              <span className="sr-only">{other.page.name}: </span>
              {l.of(other)}
            </div>
          </div>
        ))}

        <div className={row}>
          <div className={cell(0, "max-md:px-0 pb-6.5")}>
            <AddToCartButton
              {...cartButton}
              className={cn(
                button,
                "h-12! min-h-12! px-4! text-base! md:px-7! disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
              )}
            />
          </div>
          <div className={cell(1, "max-md:px-0 pb-6.5 md:col-start-3")}>
            <Link
              href={`/products/${other.slug}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xs border-[1.5px] border-foreground px-4 text-center font-semibold transition-colors hover:bg-foreground hover:text-background max-md:w-full md:px-7"
            >
              See the {other.page.name}
            </Link>
          </div>
        </div>
      </div>

      {range.compare?.same ? (
        <p className="mt-[clamp(18px,2vw,30px)] border-t border-foreground/15 pt-4.5 text-muted-foreground">
          <b className="mr-2.5 font-semibold text-foreground">
            The same on both
          </b>
          {range.compare.same}
        </p>
      ) : null}
    </section>
  );
}
