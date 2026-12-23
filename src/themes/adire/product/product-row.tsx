"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductRail as ModaveProductRail } from "@/themes/modave/product/ProductRail/product-rail";
import type { Product } from "@/features/Products/types/products";
import { cardProps } from "../lib/card-props";
import { container, iconButton, sectionTitle, textLink } from "../lib/styles";
import { ProductCard } from "./product-card";

/** Whether the track can move, for the arrows. Read again when `shows` changes. */
export function useTrack(shows: number | string) {
  const [track, setTrack] = useState<HTMLDivElement | null>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  useEffect(() => {
    if (!track) return;
    const read = () =>
      setEnds({
        start: track.scrollLeft < 4,
        end: track.scrollLeft + track.clientWidth > track.scrollWidth - 4,
      });
    track.addEventListener("scroll", read, { passive: true });
    // Reads once on its own when it starts watching.
    const resized = new ResizeObserver(read);
    resized.observe(track);
    return () => {
      track.removeEventListener("scroll", read);
      resized.disconnect();
    };
  }, [track, shows]);

  const move = (dir: -1 | 1) =>
    track?.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });

  return { setTrack, ends, move };
}

/** Cards in one line: four across on a laptop, a swipe on a phone. */
export function ProductTrack({
  products,
  label,
  track,
}: {
  products: Product[];
  label?: string;
  track: ReturnType<typeof useTrack>;
}) {
  const { setTrack } = track;
  return (
    <div
      ref={setTrack}
      role="group"
      aria-label={label}
      className="relative -mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[minmax(160px,42%)] grid-flow-col gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:scroll-px-8 md:auto-cols-[30%] md:gap-5 md:px-8 lg:mx-0 lg:scroll-px-0 lg:auto-cols-[calc((100%-4.5rem)/4)] lg:gap-6 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {products.map((p, i) => (
        <div key={`${p.id}-${i}`} className="snap-start">
          <ProductCard
            {...cardProps(p)}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 30vw, 42vw"
          />
        </div>
      ))}
    </div>
  );
}

/** Previous and next, only while there is more than fits. */
export function TrackArrows({
  track,
  label,
}: {
  track: ReturnType<typeof useTrack>;
  label?: string;
}) {
  if (track.ends.start && track.ends.end) return null;
  return (
    <div className="hidden gap-1 lg:flex">
      <button
        type="button"
        className={iconButton}
        aria-label={`Earlier in ${label ?? "this row"}`}
        disabled={track.ends.start}
        onClick={() => track.move(-1)}
      >
        <ChevronLeft className="size-6" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        className={iconButton}
        aria-label={`More in ${label ?? "this row"}`}
        disabled={track.ends.end}
        onClick={() => track.move(1)}
      >
        <ChevronRight className="size-6" strokeWidth={1.5} />
      </button>
    </div>
  );
}

type RowProps = {
  title?: string;
  subtitle?: string;
  products: Product[];
  link?: { label: string; href: string };
  /** Every product at once instead of one line. */
  grid?: boolean;
};

/** A home page row: title, a link to the rest, and the products. */
export function ProductRow({
  title,
  subtitle,
  products,
  link,
  grid,
}: RowProps) {
  const track = useTrack(products.length);
  if (!products.length) return null;

  return (
    <section className={container}>
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0">
          {title ? <h2 className={sectionTitle}>{title}</h2> : null}
          {subtitle ? (
            <p className="mt-1.5 text-[16px] text-muted-foreground lg:text-[17px]">
              {subtitle}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-4">
          {link ? (
            <Link
              href={link.href}
              className={`${textLink} text-[16px] lg:text-[17px]`}
            >
              {link.label}
            </Link>
          ) : null}
          {grid ? null : <TrackArrows track={track} label={title} />}
        </div>
      </div>
      <div className="mt-4 lg:mt-7">
        {grid ? (
          <ProductGrid products={products} columns={4} />
        ) : (
          <ProductTrack products={products} label={title} track={track} />
        )}
      </div>
    </section>
  );
}

function ProductGrid({
  products,
  columns,
}: {
  products: Product[];
  columns: 3 | 4;
}) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:gap-x-6 lg:gap-y-12 ${
        columns === 4 ? "lg:grid-cols-4" : ""
      }`}
    >
      {products.map((p, i) => (
        <ProductCard key={`${p.id}-${i}`} {...cardProps(p)} />
      ))}
    </div>
  );
}

/**
 * The product list the shared pages (shop, search, a product's
 * suggestions) ask a theme for. It sits inside their own margins.
 */
export function ProductRail({
  title,
  subtitle,
  products,
  sectionClassName = "w-full py-8",
  collections,
  layout = "rail",
  wrapColumns = 3,
}: React.ComponentProps<typeof ModaveProductRail>) {
  const track = useTrack(products?.length ?? 0);
  if (!products?.length) return null;
  const wrap = layout === "wrap";

  return (
    <section className={sectionClassName}>
      {title || subtitle || collections || !wrap ? (
        <div className="mb-5 flex items-end justify-between gap-6">
          <div>
            {title ? <h2 className={sectionTitle}>{title}</h2> : null}
            {subtitle ? (
              <p className="mt-1.5 text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {collections ? (
              <Link href={`/collections/${collections}`} className={textLink}>
                See all
              </Link>
            ) : null}
            {wrap ? null : <TrackArrows track={track} label={title} />}
          </div>
        </div>
      ) : null}
      {wrap ? (
        <ProductGrid products={products} columns={wrapColumns} />
      ) : (
        <ProductTrack products={products} label={title} track={track} />
      )}
    </section>
  );
}
