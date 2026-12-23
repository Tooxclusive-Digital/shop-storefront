"use client";

import { useId, useState } from "react";
import type { Product } from "@/features/Products/types/products";
import { container, sectionTitle } from "../lib/styles";
import { ProductTrack, TrackArrows, useTrack } from "./product-row";

type Tab = { label: string; products: Product[] };

/** One row of products with a choice of list: new, best sellers, sale. */
export function ProductTabs({
  title,
  subtitle,
  tabs,
}: {
  title?: string;
  subtitle?: string;
  tabs: Tab[];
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
      {title ? <h2 className={sectionTitle}>{title}</h2> : null}
      {subtitle ? (
        <p className="mt-1.5 text-[16px] text-muted-foreground lg:text-[17px]">
          {subtitle}
        </p>
      ) : null}
      <div className="mt-3 flex items-center justify-between gap-6">
        <div
          role="tablist"
          aria-label={title}
          onKeyDown={onKeyDown}
          className="relative flex gap-6 overflow-x-auto [scrollbar-width:none]"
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
              className={`h-11 shrink-0 cursor-pointer border-b text-[17px] ${
                t === tab
                  ? "border-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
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
        className="mt-4 lg:mt-6"
      >
        <ProductTrack
          key={tab.label}
          products={tab.products}
          label={tab.label}
          track={track}
        />
      </div>
    </section>
  );
}
