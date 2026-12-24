"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { formatBoughtBy } from "@/features/reviews/ui/bought-by";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { RichText } from "@/shared/ui/rich-text";
import { wholeAmounts } from "@/shared/utils/format-money";
import { cn } from "@/lib/utils";
import { hasEnough, picksOf } from "../../home/bed/bed-product";
import {
  BED_SIZES,
  pickBedSize,
  sizeKey,
  useBedSize,
} from "../../home/bed/bed-size";
import { bedVars, button, textLink } from "../../home/bed/styles";
import { sizeOptionOf } from "../../product/facts/measure";
import {
  mattressSizes,
  nearest,
  sameSize,
  type MattressSize,
} from "../../product/Mattress/mattress-sizes";
import { band, heading, smallHeading } from "../../product/Mattress/parts";
import { Questions } from "../../product/Mattress/questions";
import { Stores } from "../../product/Mattress/stores";
import { WovenLabel } from "../../product/ProductDetails/bought-label";
import { Stars } from "../../product/ProductDetails/product-details";
import { ProductRail } from "../../product/ProductRail/product-rail";
import { Breadcrumb } from "../breadcrumb";
import { CutOpen } from "./cut-open";
import { Bench } from "./press";
import { RoomPlan } from "./room";
import type { HubExtra, HubMattress, MattressHubProps } from "./types";

const FEW = 3;
const buy = cn(
  button,
  "h-13! min-h-13! px-7! text-base! disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
);

/** What it costs in the shopper's money, without the .00. */
function usePriceOf() {
  const money = useDisplayMoney();
  return (price: number) => wholeAmounts(money(price));
}

/** Both mattresses in one size, which every section below follows. */
function useSizes({ pair, range }: Pick<MattressHubProps, "pair" | "range">) {
  const usual = useBedSize();
  const [picked, setPicked] = useState<string | null>(null);
  const each = useMemo(
    () => pair.map((m) => mattressSizes(m, range)),
    [pair, range],
  );
  // Every size either is made in, and whether there is one of either.
  const all = useMemo(() => {
    const seen = new Map<string, MattressSize>();
    for (const size of each.flat()) {
      const key = sizeKey(size.value);
      const had = seen.get(key);
      seen.set(key, {
        ...(had ?? size),
        inStock: size.inStock || !!had?.inStock,
      });
    }
    const place = (s: MattressSize) =>
      range.sizes.findIndex((r) => sizeKey(r.name) === sizeKey(s.value));
    return [...seen.values()].sort((a, b) => place(a) - place(b));
  }, [each, range]);

  const size = sameSize(all, picked) ?? sameSize(all, usual.name) ?? all[0];
  const pick = (to: MattressSize) => {
    setPicked(to.value);
    // The home page and the next visit open on it too.
    const known = BED_SIZES.find((s) => sizeKey(s.name) === sizeKey(to.value));
    if (known) pickBedSize(known);
  };
  return { all, each, size, pick };
}

/** One of the two: what it is, what it costs in this size, how to buy it. */
function Buy({
  mattress,
  sizes,
  size,
  all,
  onSize,
}: {
  mattress: HubMattress;
  sizes: MattressSize[];
  size: MattressSize;
  all: MattressSize[];
  onSize: (size: MattressSize) => void;
}) {
  const { canSee } = useCanSeePrice();
  const priceOf = usePriceOf();
  const own = sameSize(sizes, size.value);
  const option = sizeOptionOf(mattress);
  const others = own?.inStock ? "" : nearest(sizes, size);
  const stock = !own
    ? `Not made in ${size.name}`
    : own.inStock
      ? own.left !== null && own.left <= FEW
        ? `Only ${own.left} left`
        : "In stock"
      : others
        ? `Try ${others}`
        : "";
  const liked = [
    mattress.rating?.toFixed(1),
    mattress.bought_by
      ? `${mattress.rating ? "bought" : "Bought"} by ${formatBoughtBy(mattress.bought_by)} customers`
      : "",
  ]
    .filter(Boolean)
    .join(", ");
  const href = `/products/${mattress.slug}${own?.id ? `?variant=${own.id}` : ""}`;

  return (
    <>
      <h2 className="font-heading text-[27px] leading-[1.05] font-semibold tracking-[-0.015em] text-balance lining-nums md:text-[clamp(27px,2.5vw,37px)]">
        <Link href={href}>{mattress.name}</Link>
      </h2>
      <p className="mt-1">{mattress.feel}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {canSee && own?.price ? (
          <b className="text-2xl leading-[1.2] font-bold tracking-[-0.02em] md:text-[clamp(24px,2vw,30px)]">
            {priceOf(own.price)}
          </b>
        ) : null}
        <select
          aria-label="Size"
          value={size.value}
          onChange={(e) => {
            const to = all.find((s) => s.value === e.target.value);
            if (to) onSize(to);
          }}
          className="field-sizing-content h-11 max-w-full cursor-pointer rounded-xs border-[1.5px] border-foreground bg-background px-2.5 text-[15px] font-semibold"
        >
          {all.map((s) => (
            <option key={s.value} value={s.value}>
              {s.name}
            </option>
          ))}
        </select>
        <span aria-live="polite" className="font-semibold">
          {stock}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1.5">
        <AddToCartButton
          slug={mattress.slug}
          variantId={own?.id}
          quantity={mattress.moq || 1}
          name={mattress.name}
          image={mattress.image}
          unitPrice={own?.price ?? 0}
          maxQty={own?.left}
          attributes={
            own && option ? { [option.name]: own.value } : undefined
          }
          disabled={!own?.inStock}
          label={own?.inStock ? "Add to cart" : own ? "Sold out" : "Not made"}
          className={cn(buy, "w-auto! min-w-42.5 max-md:flex-1 md:flex-none")}
        />
        <Link href={href} className={textLink}>
          See the {mattress.short}
        </Link>
        {liked ? (
          <span className="inline-flex items-center gap-2 font-semibold">
            {mattress.rating ? (
              <Stars rating={mattress.rating} className="size-4" />
            ) : null}
            {liked}
          </span>
        ) : null}
      </div>
    </>
  );
}

/** Something that goes with the mattress, in the same size. */
function Extra({ extra, size }: { extra: HubExtra; size: MattressSize }) {
  const { item, image, cutOut, text } = extra;
  const { canSee } = useCanSeePrice();
  const priceOf = usePriceOf();
  const sized = item.variants.some((v) => v.size);
  const variant =
    item.variants.find(
      (v) => !sized || sizeKey(v.size) === sizeKey(size.value),
    ) ?? null;
  const inStock = hasEnough(variant, item.moq);
  const href = `/products/${item.slug}${variant ? `?variant=${variant.id}` : ""}`;

  return (
    <article className="max-md:grid max-md:grid-cols-[112px_minmax(0,1fr)] max-md:gap-x-4 md:flex md:flex-col">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="relative block aspect-square self-start overflow-hidden rounded-[3px] bg-background max-md:row-span-2 md:aspect-[4/3] md:self-stretch"
      >
        {image ? (
          <Image
            src={image.src}
            alt={image.alt ?? ""}
            fill
            sizes="(min-width: 768px) 32vw, 112px"
            className={cutOut ? "object-contain p-[8%]" : "object-cover"}
          />
        ) : null}
      </Link>
      <div className="md:mt-3.5">
        <h3 className={smallHeading}>
          <Link href={href}>{item.name}</Link>
        </h3>
        {text ? (
          <p className="mt-1 line-clamp-3 max-w-100 text-muted-foreground">
            {text}
          </p>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mt-auto md:pt-3">
        {inStock && variant ? (
          <>
            {canSee ? (
              <b className="text-lg leading-tight font-bold">
                {priceOf(variant.price)}
              </b>
            ) : null}
            <AddToCartButton
              slug={item.slug}
              variantId={variant.id}
              quantity={item.moq}
              name={item.name}
              image={variant.image ?? item.image}
              unitPrice={variant.price}
              maxQty={variant.left}
              attributes={picksOf(item, variant)}
              className={cn(buy, "h-12! min-h-12! w-auto! max-md:grow md:flex-none")}
            />
          </>
        ) : (
          <>
            <b className="font-semibold">
              {variant ? `Sold out in ${size.name}` : `Not made in ${size.name}`}
            </b>
            <Link href={`/products/${item.slug}`} className={textLink}>
              See its sizes
            </Link>
          </>
        )}
      </div>
    </article>
  );
}

/**
 * The mattresses' own category page. Two mattresses cut open and pressed
 * by the same ball, so the difference is seen and not read about; then
 * whether the bed fits the room, and what finishes it.
 */
export function MattressHubPage({
  title,
  crumbs,
  words,
  range,
  pair,
  others,
  extras,
  questions,
  questionsTitle,
  stores,
  more,
  about,
}: MattressHubProps) {
  const { all, each, size, pick } = useSizes({ pair, range });
  const { canSee } = useCanSeePrice();
  const priceOf = usePriceOf();
  const [bench] = useState(() => new Bench());
  const [asked, setAsked] = useState<string | null>(null);

  // Pressed once by itself, so it is plain that it can be.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      if (!bench.touched) bench.tap();
    }, 1100);
    return () => clearTimeout(timer);
  }, [bench]);

  const prices = each.map((s) => sameSize(s, size.value)?.price ?? null);
  const [first, second] = prices;
  const needs = (range.compare?.needs ?? []).filter((n) => {
    if (!n.label?.trim()) return false;
    if (n.slug) return pair.some((m) => m.slug === n.slug);
    // Which costs less is only an answer when both have a price.
    return canSee && !!first && !!second && first !== second;
  });
  const need = needs.find((n) => n.label === asked) ?? null;
  const win = !need
    ? null
    : need.slug
      ? pair.findIndex((m) => m.slug === need.slug)
      : first! < second!
        ? 0
        : 1;
  const why =
    need && win !== null
      ? `The ${pair[win].short}. ${
          need.slug
            ? (need.text ?? "")
            : `It’s ${priceOf(Math.abs(first! - second!))} less in ${size.name}.`
        }`
      : "Pick one and we’ll point you to the right one.";

  const quotes = pair.filter((m) => m.quote);

  return (
    <div style={bedVars} className="text-[15px] leading-[1.6]">
      <section className="relative isolate flex flex-col overflow-hidden bg-(--sand) pt-[clamp(10px,1.2vw,18px)] pb-[clamp(34px,3.6vw,54px)] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] md:gap-x-[clamp(24px,4vw,60px)]">
        <div
          aria-hidden
          // The brand's contour lines, in clay on sand.
          className="absolute inset-0 -z-10 bg-(--tape) opacity-35 mask-[url(/images/lsahome/contour-lines.svg)] mask-cover mask-center"
        />
        <div className="px-(--pad) md:self-end md:pr-0">
          <Breadcrumb items={crumbs} />
          <h1 className="font-heading text-[clamp(42px,4.6vw,70px)] leading-[0.98] font-semibold tracking-[-0.015em] lining-nums">
            {title}
          </h1>
          <p className="mt-2 max-w-125">
            {words.text}{" "}
            <button
              type="button"
              onClick={() => bench.tap()}
              className="cursor-pointer text-[15px] font-semibold underline decoration-1 underline-offset-[5px] hover:decoration-2"
            >
              Press both
            </button>{" "}
            to feel the difference.
          </p>
        </div>

        {needs.length ? (
          <div className="min-w-0 max-md:order-last max-md:mt-8.5 max-md:px-(--pad) md:self-end md:pr-(--pad)">
            <p id="what-matters" className="font-semibold">
              {range.compare?.question ?? "What matters most to you?"}
            </p>
            <div
              role="group"
              aria-labelledby="what-matters"
              className="mt-2.5 flex gap-2.5 max-md:-mx-(--pad) max-md:overflow-x-auto max-md:px-(--pad) max-md:pb-0.5 max-md:[scrollbar-width:none] md:flex-wrap"
            >
              {needs.map((n) => (
                <button
                  key={n.label}
                  type="button"
                  aria-pressed={n === need}
                  onClick={() => {
                    setAsked(n === need ? null : n.label);
                    if (n !== need) bench.tap();
                  }}
                  className={cn(
                    "min-h-11.5 shrink-0 cursor-pointer rounded-xs border-[1.5px] border-foreground px-4.5 text-[15px] font-semibold transition-colors",
                    n === need
                      ? "bg-foreground text-background"
                      : "bg-(--sand) hover:bg-foreground/8",
                  )}
                >
                  {n.label}
                </button>
              ))}
            </div>
            <p
              aria-live="polite"
              className="mt-2.5 min-h-12 max-w-160 md:min-h-6"
            >
              {why}
            </p>
          </div>
        ) : null}

        <div className="grid gap-x-[clamp(14px,1.7vw,26px)] gap-y-8.5 max-md:mt-1 md:col-span-2 md:mt-2 md:grid-cols-2">
          {pair.map((mattress, i) => (
            <div key={mattress.slug} className="min-w-0">
              <CutOpen
                id={mattress.slug}
                name={mattress.short}
                layers={mattress.layers}
                core={mattress.core}
                edge={mattress.edge}
                make={mattress.make}
                bench={bench}
                mirrored={i === 1}
                faded={win !== null && win !== i}
              >
                {win === i ? (
                  <WovenLabel
                    className={cn(
                      "absolute! bottom-5",
                      i ? "left-[15%]" : "right-[15%]",
                    )}
                  >
                    Our pick for you
                  </WovenLabel>
                ) : null}
              </CutOpen>
              <div
                className={cn(
                  "px-(--pad) pt-[clamp(12px,1.3vw,20px)]",
                  i ? "md:pl-0" : "md:pr-0",
                )}
              >
                <Buy
                  mattress={mattress}
                  sizes={each[i]}
                  size={size}
                  all={all}
                  onSize={pick}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {others.length ? (
        <section className={band}>
          <h2 className={heading}>More mattresses</h2>
          <ProductRail products={others} sectionClassName="mt-6" />
        </section>
      ) : null}

      <RoomPlan
        title={words.room.title}
        text={words.room.text}
        sizes={all}
        size={size}
        onSize={pick}
      />

      <section className={band}>
        <h2 className={heading}>{words.insideTitle}</h2>
        <div className="mt-[clamp(20px,2.4vw,36px)] grid gap-x-[clamp(16px,2.2vw,34px)] gap-y-8.5 md:grid-cols-2">
          {pair.map((mattress) => (
            <div key={mattress.slug}>
              {mattress.photo ? (
                <div className="relative aspect-[5/4] overflow-hidden rounded-[3px] bg-muted md:aspect-[3/2]">
                  <Image
                    src={mattress.photo.src}
                    alt={mattress.photo.alt ?? ""}
                    fill
                    sizes="(min-width: 768px) 46vw, 92vw"
                    className="object-cover object-[50%_32%]"
                  />
                </div>
              ) : null}
              <h3 className={cn(heading, "mt-4")}>{mattress.short}</h3>
              <dl className="mt-3.5">
                {mattress.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 border-t border-foreground/15 py-2.5 leading-normal md:grid-cols-[150px_minmax(0,1fr)] md:gap-4.5"
                  >
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        {range.compare?.same ? (
          <p className="mt-6 border-t border-foreground/15 pt-4.5 text-muted-foreground">
            <b className="mr-1.5 font-semibold text-foreground">
              The same on both:
            </b>
            {range.compare.same}
          </p>
        ) : null}
      </section>

      {extras.length ? (
        <section className={cn(band, "bg-(--sand)")}>
          <h2 className={heading}>
            {words.extrasTitle.replaceAll("{size}", size.name)}
          </h2>
          <div className="mt-[clamp(20px,2.4vw,36px)] grid gap-x-[clamp(14px,1.7vw,26px)] gap-y-7.5 md:grid-cols-3">
            {extras.map((extra) => (
              <Extra key={extra.item.slug} extra={extra} size={size} />
            ))}
          </div>
        </section>
      ) : null}

      {quotes.length ? (
        <section className={band}>
          <h2 className={heading}>What people say</h2>
          <div className="mt-[clamp(20px,2.4vw,36px)] grid gap-x-[clamp(24px,5vw,84px)] gap-y-8 md:grid-cols-2">
            {quotes.map(({ quote, slug, short }) => (
              <blockquote key={slug}>
                <Stars rating={quote!.rating} />
                <p
                  className={cn(
                    heading,
                    "my-3 text-[24px] leading-[1.15] text-pretty md:text-[clamp(24px,2.2vw,32px)] md:leading-[1.15]",
                  )}
                >
                  “{quote!.text}”
                </p>
                <footer>
                  <b className="font-semibold">{quote!.by}</b>{" "}
                  <span className="text-muted-foreground">on the {short}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      <Questions
        title={questionsTitle}
        items={questions}
        className={quotes.length ? "pt-0" : undefined}
      />

      <Stores
        title={range.storesTitle}
        stores={stores}
        className="bg-(--sand)"
      />

      {more.links.length ? (
        <section className={band}>
          <h2 className={heading}>{more.title}</h2>
          <ul className="mt-[clamp(18px,2vw,30px)] grid grid-cols-2 gap-[clamp(12px,1.5vw,22px)] md:grid-cols-4">
            {more.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="group block">
                  <span className="relative block aspect-square overflow-hidden rounded-[3px] bg-(--sand)">
                    <Image
                      src={link.image.src}
                      alt={link.image.alt ?? ""}
                      fill
                      sizes="(min-width: 768px) 23vw, 46vw"
                      className={cn(
                        "mix-blend-multiply",
                        link.cutOut ? "object-contain p-[11%]" : "object-cover",
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      smallHeading,
                      "mt-3 block underline-offset-4 group-hover:underline",
                    )}
                  >
                    {link.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {about ? (
        <section className="px-(--pad) pb-[clamp(40px,4.4vw,68px)]">
          <details className="group border-y border-foreground/15">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-5 py-2 text-base font-semibold [&::-webkit-details-marker]:hidden">
              {about.title}
              <ChevronDown
                aria-hidden
                className="size-5.5 shrink-0 transition-transform group-open:rotate-180"
              />
            </summary>
            <RichText
              html={about.html}
              size="sm"
              className="max-w-190 pb-6"
            />
          </details>
        </section>
      ) : null}
    </div>
  );
}
