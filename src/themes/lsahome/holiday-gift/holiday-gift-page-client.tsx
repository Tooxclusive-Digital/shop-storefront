"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { useMoney } from "@/shared/hooks/use-money";
import {
  BUDGETS,
  GIFT_BOX_COPY,
  GIFT_GROUPS,
  HOLIDAY_GIFT_FAQ,
  HOLIDAY_GIFT_IMAGES,
  INTERESTS,
  LUXUS_TRUNK_HREF,
  PACKAGING_LABEL,
  type GiftBoxCopy,
} from "./holiday-gift-content";
import { OtherGiftItems, type OtherGiftItem } from "./other-gift-items-section";

/** What the page needs of each box, picked out on the server so the
 * client gets a small, plain payload rather than whole products. */
export type HolidayGiftBox = {
  slug: string;
  name: string;
  /** The lowest price a shopper can pay: the box with its cheapest picks. */
  price: number;
  /** Picks can raise the price, so it reads "From". */
  hasRange: boolean;
  soldOut: boolean;
  image: { src: string; alt: string } | null;
};

type BudgetId = (typeof BUDGETS)[number]["id"];
type InterestId = (typeof INTERESTS)[number]["id"];

type Group = { id: string; title: string; note?: string; boxes: HolidayGiftBox[] };

function groupBoxes(boxes: HolidayGiftBox[]): Group[] {
  const byPrice = [...boxes].sort((a, b) => a.price - b.price);
  const groups: Group[] = GIFT_GROUPS.map((g) => ({
    id: g.id,
    title: g.title,
    note: g.note,
    boxes: byPrice.filter((b) => {
      const copy = GIFT_BOX_COPY[b.slug];
      return copy != null && g.packaging.includes(copy.packaging);
    }),
  }));
  // A box added to the collection before it has copy here still shows.
  const uncopied = byPrice.filter((b) => GIFT_BOX_COPY[b.slug] == null);
  if (uncopied.length) {
    groups.push({ id: "more", title: "More gift sets", boxes: uncopied });
  }
  return groups;
}

function matches(box: HolidayGiftBox, budget: BudgetId, interest: InterestId) {
  const range = BUDGETS.find((b) => b.id === budget) ?? BUDGETS[0];
  if (box.price < range.min || box.price >= range.max) return false;
  if (interest === "all") return true;
  return GIFT_BOX_COPY[box.slug]?.interests.includes(interest) ?? false;
}

/**
 * lsahome's Holiday Gift page: an editorial spread per gift box, grouped
 * by how it's packed, with budget and interest filters pinned under the
 * header. Same container, eyebrow and heading styles as the Concierge and
 * Stores pages.
 */
export function HolidayGiftPageClient({
  boxes,
  otherGifts,
}: {
  boxes: HolidayGiftBox[];
  otherGifts: OtherGiftItem[];
}) {
  const money = useMoney();
  const [budget, setBudget] = useState<BudgetId>("all");
  const [interest, setInterest] = useState<InterestId>("all");

  const filtered = groupBoxes(boxes)
    .map((g) => ({ ...g, boxes: g.boxes.filter((b) => matches(b, budget, interest)) }))
    .filter((g) => g.boxes.length > 0);
  const shown = filtered.reduce((n, g) => n + g.boxes.length, 0);
  // Photo sides alternate down the whole page, across groups, over the
  // boxes still showing.
  const visibleGroups = filtered.map((g, gi) => {
    const before = filtered.slice(0, gi).reduce((n, x) => n + x.boxes.length, 0);
    return {
      ...g,
      boxes: g.boxes.map((b, i) => ({ box: b, flip: (before + i) % 2 === 1 })),
    };
  });

  const reset = () => {
    setBudget("all");
    setInterest("all");
  };

  return (
    <div>
      {/* ---------- Hero ----------
          Short enough that the filters show without scrolling: the
          viewport less the promo strip, the header (122px with its search
          row below lg, 57px from lg), the filter bar and a margin. */}
      <section className="relative h-[clamp(320px,calc(100svh_-_270px),480px)] w-full overflow-hidden text-white lg:h-[clamp(380px,calc(100svh_-_180px),480px)]">
        <Image
          src={HOLIDAY_GIFT_IMAGES.heroDesktop.src}
          alt={HOLIDAY_GIFT_IMAGES.heroDesktop.alt}
          fill
          priority
          fetchPriority="high"
          sizes="(min-width: 768px) 100vw, 1px"
          className="hidden object-cover object-[50%_62%] md:block"
        />
        <Image
          src={HOLIDAY_GIFT_IMAGES.heroMobile.src}
          alt={HOLIDAY_GIFT_IMAGES.heroMobile.alt}
          fill
          priority
          sizes="(max-width: 767px) 100vw, 1px"
          className="object-cover object-center md:hidden"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/35 via-black/40 to-black/45 md:bg-linear-to-r md:from-black/60 md:via-black/25 md:to-transparent" />
        <div className="relative mx-auto flex h-full w-[95%] max-w-[88rem] flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/90">
            The Holiday Edit
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-none md:text-6xl">
            Gifts that feel like home
          </h1>
          <p className="mt-4 max-w-md text-base text-white/90 md:text-lg">
            Gift boxes of robes, linens and fragrance. You choose the scents and colours, and we
            pack each one by hand.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
              <a href="#boxes">Shop the boxes</a>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/70 bg-transparent text-white hover:bg-white/10"
            >
              <a href="#corporate">Corporate gifting</a>
            </Button>
          </div>
        </div>
      </section>

      {/* ---------- Filters ----------
          Pinned under the header from lg, where the header is one 57px
          row. Below lg the header carries a search row too (122–130px),
          and pinning a two-row filter bar under it would cover a third of
          a phone, so there it scrolls with the page. */}
      <div
        id="boxes"
        className="z-30 scroll-mt-[132px] border-b bg-background lg:sticky lg:top-[57px] lg:scroll-mt-[57px]"
      >
        <div className="mx-auto flex w-[95%] max-w-[88rem] flex-col gap-2 py-3 md:flex-row md:items-center md:gap-9 md:py-4">
          <FilterGroup
            label="Budget"
            options={BUDGETS}
            value={budget}
            onChange={(v) => setBudget(v as BudgetId)}
          />
          <FilterGroup
            label="They love"
            options={INTERESTS}
            value={interest}
            onChange={(v) => setInterest(v as InterestId)}
          />
          <p className="ml-auto hidden text-sm text-muted-foreground md:block" aria-live="polite">
            {shown} gift {shown === 1 ? "box" : "boxes"}
          </p>
        </div>
      </div>

      {/* ---------- Boxes ---------- */}
      <div className="mx-auto w-[95%] max-w-[88rem]">
        {shown === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            No box matches both.{" "}
            <button
              type="button"
              onClick={reset}
              className="font-semibold text-foreground underline underline-offset-4"
            >
              Show them all
            </button>
          </p>
        ) : null}

        {visibleGroups.map((group, gi) => (
          <section key={group.id} aria-labelledby={`gift-group-${group.id}`}>
            <div
              className={`flex flex-col gap-1 border-b pb-3 md:flex-row md:items-baseline md:justify-between ${
                gi === 0 ? "mt-10 md:mt-12" : "mt-16 md:mt-24"
              }`}
            >
              <h2
                id={`gift-group-${group.id}`}
                className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
              >
                {group.title}
              </h2>
              {group.note ? (
                <p className="text-sm text-muted-foreground">{group.note}</p>
              ) : null}
            </div>

            {group.boxes.map(({ box, flip }) => (
              <GiftSpread
                key={box.slug}
                box={box}
                copy={GIFT_BOX_COPY[box.slug]}
                flip={flip}
                price={money(box.price)}
              />
            ))}
          </section>
        ))}

        {/* ---------- Other gift items ----------
            Outside the filters: those choose between boxes. */}
        <OtherGiftItems items={otherGifts} className="mt-16 md:mt-24" />

        {/* ---------- Luxus trunk ---------- */}
        <section className="mt-20 grid grid-cols-3 gap-3 md:mt-28 md:grid-cols-[1fr_1fr_1fr_1.3fr] md:items-end md:gap-6">
          {HOLIDAY_GIFT_IMAGES.trunks.map((t) => (
            <figure key={t.colour}>
              <div className="relative aspect-[9/10] overflow-hidden bg-muted">
                <Image
                  src={t.src}
                  alt={`${t.colour} Luxus trunk, open`}
                  fill
                  sizes="(min-width: 768px) 22vw, 31vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-sm text-muted-foreground">{t.colour}</figcaption>
            </figure>
          ))}
          <ScrollReveal className="col-span-3 mt-4 md:col-span-1 md:mt-0 md:pl-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              The Luxus trunk
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-4xl">
              The box is part of the gift
            </h2>
            <p className="mt-3 text-muted-foreground">
              Woven, studded and lined, in three sizes and three colours. After the holidays it
              stores throws, linens or toys.
            </p>
            <Link
              href={LUXUS_TRUNK_HREF}
              className="mt-5 inline-block border-b border-current pb-0.5 text-sm font-semibold text-foreground"
            >
              Shop the Luxus trunk
            </Link>
          </ScrollReveal>
        </section>
      </div>

      {/* ---------- Corporate ---------- */}
      <section id="corporate" className="mt-20 scroll-mt-[132px] bg-primary text-white md:mt-28 lg:scroll-mt-[57px]">
        <div className="mx-auto grid w-[95%] max-w-[88rem] items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="relative -mx-[2.5vw] h-72 md:mx-0 md:h-[460px]">
            <Image
              src={HOLIDAY_GIFT_IMAGES.corporate.src}
              alt={HOLIDAY_GIFT_IMAGES.corporate.alt}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="max-w-md pb-14 md:py-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Corporate gifting
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold md:text-5xl">
              Gifts for your team and clients
            </h2>
            <p className="mt-4 text-white/85">
              Ordering for a team or for clients? Tell us how many boxes, your budget and where
              they&apos;re going, and we&apos;ll put together a quote.
            </p>
            <Button asChild size="lg" className="mt-7 bg-white text-primary hover:bg-white/90">
              <Link href="/contact">Contact our team</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto w-[95%] max-w-[88rem]">
        {/* ---------- How it reaches them ---------- */}
        <section className="mt-16 grid gap-10 text-center md:mt-24 md:grid-cols-3">
          <Note title="Choose as you order">
            Pick each scent, colour and size on the box&apos;s page, from what&apos;s in stock.
          </Note>
          <Note title="Packed by hand">
            Every box is packed by our team and tied with ribbon.
          </Note>
          <Note title="In time for Christmas">
            Order by 22 December for delivery before Christmas, or collect from{" "}
            <Link href="/pages/our-stores" className="text-foreground underline underline-offset-4">
              our stores
            </Link>
            .
          </Note>
        </section>

        {/* ---------- Questions ---------- */}
        <section className="mx-auto mt-16 max-w-3xl md:mt-24">
          <h2 className="mb-6 text-center font-heading text-3xl font-semibold text-foreground md:text-4xl">
            Questions
          </h2>
          <div className="border-b">
            {HOLIDAY_GIFT_FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="group border-t">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="text-xl font-normal leading-none">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">–</span>
                  </span>
                </summary>
                <p className="pb-5 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function FilterGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]"
    >
      <span className="mr-1 shrink-0 whitespace-nowrap text-xs text-muted-foreground">{label}</span>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`h-8 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
              on
                ? "border-primary bg-primary text-white"
                : "border-border bg-background text-foreground hover:border-muted-foreground"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function GiftSpread({
  box,
  copy,
  flip,
  price,
}: {
  box: HolidayGiftBox;
  copy?: GiftBoxCopy;
  flip: boolean;
  price: string;
}) {
  const href = `/products/${box.slug}`;
  const luxus = copy && copy.packaging !== "gift-box";

  return (
    <ScrollReveal className="grid items-center gap-8 border-b py-10 md:grid-cols-[1.15fr_1fr] md:gap-16 md:py-14">
      <Link
        href={href}
        className={`relative block aspect-[3/2] overflow-hidden bg-muted ${flip ? "md:order-2" : ""}`}
      >
        {box.image ? (
          <Image
            src={box.image.src}
            alt={box.image.alt}
            fill
            sizes="(min-width: 768px) 52vw, 95vw"
            className="object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
        ) : null}
      </Link>

      <div className="max-w-md">
        <p className="text-sm text-muted-foreground">
          {box.hasRange ? "From " : null}
          <span className="font-semibold text-foreground">{price}</span>
          {box.soldOut ? <span> · Sold out</span> : null}
        </p>
        <h3 className="mt-2 font-heading text-3xl font-semibold leading-tight text-foreground md:text-5xl">
          <Link href={href}>{box.name}</Link>
        </h3>
        {copy ? (
          <>
            <p className="mt-3 text-muted-foreground md:text-lg">{copy.lede}</p>
            <ul className="mt-5 border-t">
              {copy.contents.map((c) => (
                <li
                  key={c.item}
                  className="flex justify-between gap-4 border-b py-2.5 text-sm text-foreground"
                >
                  <span>{c.item}</span>
                  {c.note ? (
                    <span className="text-right text-[13px] text-muted-foreground">{c.note}</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2.5 text-[13px] text-muted-foreground">
              {luxus ? (
                <span aria-hidden className="flex gap-1">
                  <span className="size-2.5 rounded-[2px] bg-red-700" />
                  <span className="size-2.5 rounded-[2px] bg-neutral-900" />
                  <span className="size-2.5 rounded-[2px] bg-emerald-200" />
                </span>
              ) : (
                <span aria-hidden className="size-2.5 rounded-[2px] bg-red-700" />
              )}
              {PACKAGING_LABEL[copy.packaging]}
            </p>
          </>
        ) : null}
        <Button asChild size="lg" className="mt-6">
          <Link href={href}>Choose your box</Link>
        </Button>
      </div>
    </ScrollReveal>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-heading text-2xl font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
