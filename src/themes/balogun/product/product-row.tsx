"use client";

import Link from "next/link";
import type { ProductRail as ModaveProductRail } from "@/themes/modave/product/ProductRail/product-rail";
import type { Product } from "@/features/Products/types/products";
import { cardProps } from "../../adire/lib/card-props";
import { TrackArrows, useTrack } from "../../adire/product/product-row";
import {
  container,
  outlineButton,
  sectionTitle,
  textLink,
} from "../lib/styles";
import { ProductCard } from "./product-card";

export type SeeMore = { label: string; href: string };

/** A phone shows this many, then a button to the rest. */
const PHONE = 6;
/** And a tablet, in rows of four. */
const TABLET = 8;

/**
 * Cards two across on a phone and up to six on a laptop, all of them. Four
 * when something stands beside them.
 */
export function ProductGrid({
  products,
  columns = 6,
  className = "",
}: {
  products: Product[];
  columns?: 4 | 6;
  className?: string;
}) {
  return (
    <ul
      className={`grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:gap-x-[18px] lg:gap-y-7 ${
        columns === 6
          ? "lg:grid-cols-5 xl:grid-cols-6"
          : "lg:grid-cols-3 xl:grid-cols-4"
      } ${className}`}
    >
      {products.map((p, i) => (
        <li key={`${p.id}-${i}`} className="min-w-0">
          <ProductCard
            {...cardProps(p)}
            sizes={
              columns === 4
                ? "(min-width: 1280px) 19vw, (min-width: 768px) 25vw, 50vw"
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * One line of six on a laptop, with arrows when there are more. A phone
 * gets them two across, the first few when `rest` leads to the others.
 */
export function ProductTrack({
  products,
  label,
  track,
  rest,
}: {
  products: Product[];
  label?: string;
  track: ReturnType<typeof useTrack>;
  rest?: SeeMore;
}) {
  const { setTrack } = track;
  return (
    <>
      <div
        ref={setTrack}
        role="group"
        aria-label={label}
        className="relative grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:snap-x lg:snap-mandatory lg:auto-cols-[calc((100%-4.5rem)/5)] lg:grid-flow-col lg:grid-cols-none lg:gap-x-[18px] lg:overflow-x-auto lg:[scrollbar-width:none] xl:auto-cols-[calc((100%-5.625rem)/6)] lg:[&::-webkit-scrollbar]:hidden"
      >
        {products.map((p, i) => (
          <div
            key={`${p.id}-${i}`}
            className={`min-w-0 snap-start ${
              rest && i >= TABLET
                ? "max-lg:hidden"
                : rest && i >= PHONE
                  ? "max-md:hidden"
                  : ""
            }`}
          >
            <ProductCard {...cardProps(p)} />
          </div>
        ))}
      </div>
      {rest ? (
        <Link
          href={rest.href}
          className={`${outlineButton} mt-[22px] w-full lg:hidden`}
        >
          {rest.label}
        </Link>
      ) : null}
    </>
  );
}

/** A title, a link to the rest, and the arrows of the row under it. */
function RowHead({
  title,
  subtitle,
  link,
  track,
}: {
  title?: string;
  subtitle?: string;
  link?: SeeMore;
  track?: ReturnType<typeof useTrack>;
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div className="min-w-0">
        {title ? <h2 className={sectionTitle}>{title}</h2> : null}
        {subtitle ? (
          <p className="mt-1 text-[16px] text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-3 max-lg:hidden">
        {link ? (
          <Link href={link.href} className={textLink}>
            {link.label}
          </Link>
        ) : null}
        {track ? (
          <div className="-my-2">
            <TrackArrows track={track} label={title} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A home page row: title, a link to the rest, and the products. */
export function ProductRow({
  title,
  subtitle,
  products,
  link,
  grid,
}: {
  title?: string;
  subtitle?: string;
  products: Product[];
  link?: SeeMore;
  /** Every product at once instead of one line. */
  grid?: boolean;
}) {
  const track = useTrack(products.length);
  if (!products.length) return null;

  return (
    <section className={container}>
      <RowHead
        title={title}
        subtitle={subtitle}
        link={link}
        track={grid ? undefined : track}
      />
      <div className="mt-3.5 lg:mt-[18px]">
        {grid ? (
          <>
            <ProductGrid products={products} />
            {link ? (
              <Link
                href={link.href}
                className={`${outlineButton} mt-[22px] w-full lg:hidden`}
              >
                {link.label}
              </Link>
            ) : null}
          </>
        ) : (
          <ProductTrack
            products={products}
            label={title}
            track={track}
            rest={link}
          />
        )}
      </div>
    </section>
  );
}

/**
 * The product list the shared pages (a product's suggestions, services)
 * ask a theme for. It sits inside their own margins.
 */
export function ProductRail({
  title,
  subtitle,
  products,
  sectionClassName = "w-full py-8",
  collections,
  layout = "rail",
}: React.ComponentProps<typeof ModaveProductRail>) {
  const track = useTrack(products?.length ?? 0);
  if (!products?.length) return null;
  const wrap = layout === "wrap";

  return (
    <section className={sectionClassName}>
      {title || subtitle || collections || !wrap ? (
        <div className="mb-4">
          <RowHead
            title={title}
            subtitle={subtitle}
            link={
              collections
                ? { label: "See all", href: `/collections/${collections}` }
                : undefined
            }
            track={wrap ? undefined : track}
          />
        </div>
      ) : null}
      {wrap ? (
        <ProductGrid products={products} />
      ) : (
        <ProductTrack products={products} label={title} track={track} />
      )}
    </section>
  );
}
