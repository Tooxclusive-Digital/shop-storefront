"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { wholeAmounts } from "@/shared/utils/format-money";
import { FAMILIES } from "../product/ProductCard/colours";
import { StayLink } from "./stay-link";
import { ALL, type Department, type Place, type ShopData } from "./catalogue";
import type { Price, Shop, Word } from "./use-shop";

/** "Whites" is "in white", and "Greys & black" is "in grey or black". */
const spoken = (label: string) =>
  label.toLowerCase().replace(/s\b/g, "").replace("&", "or");

/** "Throw blankets" in a sentence, but "Christmas gift set" keeps its C. */
const inWords = (name: string) =>
  /^(christmas|easter|valentine|eid|turkish|egyptian)/i.test(name)
    ? name[0].toUpperCase() + name.slice(1).toLowerCase()
    : name.toLowerCase();

const EVERYTHING: Place = {
  slug: ALL,
  name: "Everything",
  href: `/shop?in=${ALL}`,
};

const count = "text-[13px] text-(--sand)/70";
const line = "border-b-[1.5px] leading-snug";

/**
 * The shop in one sentence, each part of it a question, on a board that
 * lists the departments until the shopper has answered.
 */
export function ShopBoard({ shop, data }: { shop: Shop; data: ShopData }) {
  const money = useDisplayMoney();
  const { canSee } = useCanSeePrice();
  const { open, counts, place, family, price } = shop;
  const words = useRef<Partial<Record<Word, HTMLButtonElement | null>>>({});
  const [unfolded, setUnfolded] = useState<string | null>(null);

  const amount = (p: Price) =>
    `${p.over ? "over" : "up to"} ${wholeAmounts(money(p.amount))}`;

  /** Says it in the sentence, which is also where the keyboard goes next. */
  const say = (word: Word, next: Parameters<Shop["pick"]>[0]) => {
    shop.pick(next, word === "place");
    words.current[word]?.focus({ preventScroll: true });
  };

  const word = (key: Word, text: string) => {
    const isOpen = open === key;
    const last = text.lastIndexOf(" ") + 1;
    return (
      <button
        ref={(el) => {
          words.current[key] = el;
        }}
        type="button"
        aria-expanded={isOpen}
        aria-controls="shop-choices"
        onClick={() => shop.toggle(key, isOpen)}
        className={cn(
          // The page sets buttons smaller than the sentence they are in.
          "cursor-pointer border-b-3 px-0.5 text-left [font:inherit] [letter-spacing:inherit] transition-colors hover:border-(--sand)",
          isOpen ? "border-(--sand)" : "border-(--tape)/75",
        )}
      >
        {text.slice(0, last)}
        <span className="whitespace-nowrap">
          {text.slice(last)}
          <ChevronDown
            aria-hidden
            strokeWidth={2.2}
            className={cn(
              "ml-[.18em] inline size-[.42em] align-[.12em] transition-transform motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
          />
        </span>
      </button>
    );
  };

  const inPlace = data.departments.find((d) => d.slug === place);
  const what =
    !place || place === ALL
      ? "everything"
      : inPlace?.hub
        ? `all of ${inPlace.name}`
        : inWords(data.names[place]);

  const colours = data.families.length > 1;
  const many = (slug: string) =>
    counts
      ? (counts.places[slug] ?? 0)
      : slug === ALL
        ? data.total
        : data.counts[slug];

  const option = (to: Place, { lead = false, name = to.name } = {}) => {
    const n = many(to.slug);
    const on = place === to.slug;
    const className = cn(
      "group/option items-baseline gap-2",
      lead
        ? "flex min-h-11 font-heading text-[27px] leading-tight font-semibold text-[#E3C9BB] max-md:min-h-14 max-md:items-center md:text-[clamp(27px,2.25vw,34px)]"
        : "flex min-h-11 max-md:items-center max-md:justify-between md:min-h-8 md:py-1 md:text-[15px]",
    );
    const inside = (
      <>
        <span
          className={cn(
            line,
            on
              ? "border-(--sand) font-semibold"
              : "border-transparent group-hover/option:border-(--tape)",
          )}
        >
          {name}
        </span>
        <small className={cn(count, lead && "font-sans text-sm font-normal")}>
          {n}
        </small>
      </>
    );
    // Nothing there with the rest of the sentence as it is.
    if (!n && !on)
      return (
        <span
          aria-disabled
          className={cn(className, "pointer-events-none opacity-45")}
        >
          {inside}
        </span>
      );
    return (
      <StayLink
        href={to.href}
        aria-current={on || undefined}
        onGo={() => say("place", { in: to.slug })}
        className={className}
      >
        {inside}
      </StayLink>
    );
  };

  const department = (d: Department) => {
    const folds = d.places.length > 0;
    const isOpen = unfolded === d.slug;
    return (
      <div key={d.slug} className="max-md:border-t max-md:border-(--sand)/22">
        {folds ? (
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setUnfolded(isOpen ? null : d.slug)}
            className="flex min-h-14 w-full cursor-pointer items-center gap-2 text-left font-heading text-[25px] leading-tight font-semibold text-[#E3C9BB] md:hidden"
          >
            {d.name}
            <small className={cn(count, "font-sans text-sm font-normal")}>
              {many(d.slug)}
            </small>
            <ChevronDown
              aria-hidden
              className={cn("ml-auto size-5", isOpen && "rotate-180")}
            />
          </button>
        ) : null}
        <div className={folds ? "max-md:hidden" : undefined}>
          {option(d, { lead: true })}
        </div>
        {folds ? (
          <ul className={cn("max-md:pb-2.5", !isOpen && "max-md:hidden")}>
            <li className="md:hidden">
              {option(d, { name: `All of ${d.name}` })}
            </li>
            {d.places.map((p) => (
              <li key={p.slug}>{option(p)}</li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  };

  // The long lists stand in columns of their own, and the rest share one.
  const long = data.departments.filter((d) => d.places.length > 3);
  const short = data.departments.filter((d) => d.places.length <= 3);

  /** A colour or a price, with how many there are of it. */
  const answer = (
    key: string,
    kind: "colours" | "prices",
    on: boolean,
    onPick: () => void,
    className: string,
    children: ReactNode,
  ) => {
    const n = counts?.[kind][key];
    const none = n === 0 && !on;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={on}
        aria-disabled={none}
        onClick={none ? undefined : onPick}
        className={cn(
          "min-h-12 cursor-pointer items-center aria-disabled:cursor-default aria-disabled:opacity-45",
          className,
        )}
      >
        {children}
        <small className="text-[13px] opacity-75 max-md:ml-auto">{n}</small>
      </button>
    );
  };

  return (
    <section className="relative isolate overflow-hidden bg-primary px-5 pt-5 text-(--sand) md:px-(--pad) md:pt-[clamp(24px,2.7vw,44px)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[url(/images/lsahome/contour-lines.svg)] bg-cover bg-center opacity-16"
      />
      <h1 className="font-heading text-[39px] leading-[1.22] font-semibold tracking-[-0.02em] lining-nums md:text-[clamp(36px,4.7vw,72px)] md:leading-[1.18]">
        Shop {word("place", what)}
        {colours ? (
          <>
            {" "}
            in {word("colour", family ? spoken(family.label) : "any colour")}
          </>
        ) : null}
        {canSee && data.prices.length ? (
          <> {word("price", price ? amount(price) : "at any price")}</>
        ) : null}
      </h1>

      <div
        id="shop-choices"
        className="pb-5 not-empty:pt-4 md:pb-[clamp(28px,2.9vw,46px)] md:not-empty:pt-[clamp(20px,2.3vw,36px)]"
      >
        {open === "place" ? (
          <div className="-mb-3 max-md:flex max-md:flex-col md:mb-0 md:grid md:grid-cols-4 md:gap-x-[clamp(20px,3vw,48px)] md:gap-y-8">
            {long.map(department)}
            <div className="max-md:contents md:space-y-3">
              <div className="max-md:order-last max-md:border-t max-md:border-(--sand)/22">
                {option(EVERYTHING, { lead: true })}
              </div>
              {short.map(department)}
            </div>
          </div>
        ) : open === "colour" ? (
          <div
            role="group"
            aria-label="Colour"
            className="grid grid-cols-2 gap-x-4.5 md:flex md:flex-wrap md:gap-x-[clamp(14px,1.7vw,28px)] md:gap-y-1.5"
          >
            {[
              null,
              ...FAMILIES.filter((f) => data.families.includes(f.key)),
            ].map((f) => {
              const on = (f?.key ?? null) === (family?.key ?? null);
              return answer(
                f?.key ?? "",
                "colours",
                on,
                () => say("colour", { colour: f?.key ?? null }),
                cn("flex gap-2.5", on && "font-semibold"),
                <>
                  <span
                    className={cn(
                      "size-7 shrink-0 rounded-full ring-1 ring-(--sand)/45 ring-inset",
                      on && "outline-2 outline-offset-3 outline-(--sand)",
                    )}
                    style={{
                      background:
                        f?.hex ??
                        "conic-gradient(#DDA0A6,#E3B33A,#4F7453,#2F5490,#5B4289,#DDA0A6)",
                    }}
                  />
                  {f?.label ?? "Any colour"}
                </>,
              );
            })}
          </div>
        ) : open === "price" ? (
          <div
            role="group"
            aria-label="Price"
            className="grid gap-2.5 md:flex md:flex-wrap"
          >
            {[null, ...shop.steps].map((p) => {
              const on = (p?.key ?? null) === (price?.key ?? null);
              const text = p ? amount(p) : "any price";
              return answer(
                p?.key ?? "",
                "prices",
                on,
                () => say("price", { price: p?.key ?? null }),
                cn(
                  "flex gap-2 rounded-sm border-[1.5px] px-5",
                  on
                    ? "border-(--sand) bg-(--sand) text-primary"
                    : "border-(--sand)/40 hover:border-(--sand)",
                ),
                text[0].toUpperCase() + text.slice(1),
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
