"use client";

import { useId, useState } from "react";
import type { Product } from "@/features/Products/types/products";
import { useDisplayPriceDisplay } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { wholeAmounts } from "../../adire/product/product-price";
import { TrackArrows, useTrack } from "../../adire/product/product-row";
import type { PriceBand } from "../lib/price-bands";
import { container, pill, sectionTitle, slides, textLink } from "../lib/styles";
import { ProductTrack, type SeeMore } from "./product-row";
import Link from "next/link";

type Tab = {
  label: string;
  products: Product[];
  /** Where the rest of these are. */
  rest?: SeeMore;
};

/** One row of products with a choice of list above it. */
export function ProductTabs({
  title,
  subtitle,
  tabs,
  link,
}: {
  title?: string;
  subtitle?: string;
  tabs: Tab[];
  link?: SeeMore;
}) {
  const id = useId();
  const [chosen, setChosen] = useState(0);
  const tab = tabs[chosen] ?? tabs[0];
  const track = useTrack(tab?.label ?? "");
  if (!tab) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (chosen + step + tabs.length) % tabs.length;
    setChosen(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <section className={container}>
      <div className="flex items-end justify-between gap-6">
        <div>
          {title ? <h2 className={sectionTitle}>{title}</h2> : null}
          {subtitle ? (
            <p className="mt-1 text-[16px] text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {link ? (
          <Link
            href={link.href}
            className={`${textLink} shrink-0 max-lg:hidden`}
          >
            {link.label}
          </Link>
        ) : null}
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-6 lg:mt-4">
        <div
          role="tablist"
          aria-label={title}
          onKeyDown={onKeyDown}
          className={`relative -mx-3.5 flex gap-2.5 px-3.5 md:mx-0 md:px-0 ${slides}`}
        >
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={t === tab}
              aria-controls={`${id}-panel`}
              tabIndex={t === tab ? 0 : -1}
              onClick={() => setChosen(i)}
              className={pill(t === tab)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <TrackArrows track={track} label={tab.label} />
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${chosen}`}
        className="mt-[18px]"
      >
        <ProductTrack
          key={tab.label}
          products={tab.products}
          label={tab.label}
          track={track}
          rest={tab.rest}
        />
      </div>
    </section>
  );
}

/** The shop's products by what they cost, in the currency being shown. */
export function PriceTabs({
  title,
  subtitle,
  bands,
}: {
  title?: string;
  subtitle?: string;
  bands: PriceBand[];
}) {
  const format = useDisplayPriceDisplay();
  const { canSee } = useCanSeePrice();
  if (!canSee) return null;
  const money = (n: number) => wholeAmounts(format(String(n)) ?? String(n));

  const tabs = bands.map(({ min, max, products }) => {
    const label =
      min == null
        ? `Under ${money(max!)}`
        : max == null
          ? `Over ${money(min)}`
          : `${money(min)} to ${money(max)}`;
    const query = new URLSearchParams();
    if (min != null) query.set("min", String(min));
    if (max != null) query.set("max", String(max));
    return {
      label,
      products,
      rest: {
        label: `See all ${label[0].toLowerCase()}${label.slice(1)}`,
        href: `/shop?${query}`,
      },
    };
  });
  return (
    <ProductTabs
      title={title}
      subtitle={subtitle}
      tabs={tabs}
      link={{ label: "See all products", href: "/shop" }}
    />
  );
}
