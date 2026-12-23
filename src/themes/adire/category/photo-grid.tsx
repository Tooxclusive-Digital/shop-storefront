"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import Link from "next/link";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import type { Product } from "@/features/Products/types/products";
import { cardProps } from "../lib/card-props";
import { categoryHref } from "../lib/categories";
import { emptyColumns, largePhotos, lastIsAlone } from "../lib/photo-grid";
import { textLink } from "../lib/styles";
import { ProductCard } from "../product/product-card";
import { ProductCardSkeleton } from "../product/product-skeletons";

const NONE = new Map<number, never>();

// Each card is two rows of the page's own grid, photo and words, so photos
// and names line up across it and a large photo ends level with the small
// ones beside it.
const card = "lg:grid lg:grid-rows-subgrid lg:gap-y-0";
const words = "pb-7 lg:min-h-[120px] lg:pb-9";

/** The products, with the shop's other categories in what is left of the last row. */
export function PhotoGrid({
  products,
  large: wantsLarge,
  others,
  rest,
  hasMore,
  loading,
  failed,
  onMore,
}: {
  products: Product[];
  large: boolean;
  others: StorefrontCategory[];
  /** What to say after a narrowed list, in place of the other categories. */
  rest?: React.ReactNode;
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  onMore: () => void;
}) {
  const large = wantsLarge ? largePhotos(products.length) : NONE;
  const alone = products.length === 1 && large.size > 0;
  const columns = alone ? 2 : emptyColumns(products.length, large.size);
  const besideOnPhone = lastIsAlone(products.length, large);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 pt-5 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:pt-7">
        {products.map((p, i) => {
          const size = large.get(i);
          return (
            <li
              key={p.id}
              className={`min-w-0 lg:grid lg:grid-rows-subgrid lg:gap-y-0 ${
                size
                  ? `max-md:col-span-2 lg:col-span-2 lg:row-span-4 ${size === "right" ? "lg:col-start-3" : ""}`
                  : "lg:row-span-2"
              }`}
            >
              <ProductCard
                {...cardProps(p)}
                className={`${card} ${size ? "lg:row-span-4" : "lg:row-span-2"}`}
                photoClassName={
                  size
                    ? "aspect-4/5 w-full lg:row-span-3 lg:min-h-full"
                    : "aspect-4/5"
                }
                captionClassName={words}
                sizes={
                  size
                    ? "(min-width: 768px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, 50vw"
                }
                priority={i === 0}
              />
            </li>
          );
        })}
        {rest || others.length ? (
          <Filler
            columns={columns}
            tall={alone}
            besideOnPhone={besideOnPhone}
            besideOnTablet={products.length % 2 === 1}
          >
            {rest ?? (
              <AlsoInTheShop
                categories={others}
                narrow={columns === 1}
                narrowOnPhone={besideOnPhone}
                across={columns === 0}
              />
            )}
          </Filler>
        ) : null}
        {hasMore && loading
          ? [0, 1, 2, 3].map((i) => (
              <li key={i} aria-hidden className="pb-9 lg:row-span-2">
                <ProductCardSkeleton />
              </li>
            ))
          : null}
      </ul>
      {hasMore ? (
        <More
          // Watches again after each lot.
          key={products.length}
          failed={failed}
          onMore={onMore}
        />
      ) : null}
    </>
  );
}

/** Asks for more products a couple of screens before the last of them. */
export function More({
  failed,
  onMore,
}: {
  failed: boolean;
  onMore: () => void;
}) {
  const mark = useRef<HTMLDivElement | null>(null);
  const ask = useEffectEvent(onMore);

  useEffect(() => {
    const el = mark.current;
    if (!el || failed) return;
    const watch = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && ask(),
      { rootMargin: "1500px 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [failed]);

  return (
    <div ref={mark} className="py-3 text-center">
      {failed ? (
        <p>
          The rest of the products didn&apos;t load.{" "}
          <button
            type="button"
            onClick={onMore}
            className={`${textLink} min-h-11 cursor-pointer font-medium`}
          >
            Try again
          </button>
        </p>
      ) : null}
    </div>
  );
}

const SPAN: Record<number, string> = {
  1: "lg:col-span-1 lg:[--n:1]",
  2: "lg:col-span-2 lg:[--n:2]",
  3: "lg:col-span-3 lg:[--n:3]",
};

/**
 * Fills what the products leave of the last row, as tall as the photos in
 * it, or goes across the page under a full one.
 */
function Filler({
  columns,
  tall,
  besideOnPhone,
  besideOnTablet,
  children,
}: {
  columns: number;
  /** Beside a single large photo, which is two rows tall. */
  tall: boolean;
  besideOnPhone: boolean;
  besideOnTablet: boolean;
  children: React.ReactNode;
}) {
  const beside = columns > 0;
  return (
    <li
      className={`grid self-start bg-secondary text-secondary-foreground [--gap:0.75rem] [--n:1] md:[--gap:1.25rem] lg:[--gap:1.5rem] ${
        besideOnPhone ? "max-md:mb-7" : "max-md:col-span-2"
      } ${besideOnTablet ? "" : "md:max-lg:col-span-2"} ${
        SPAN[columns] ?? "lg:col-span-4"
      } ${tall ? "lg:row-span-3 lg:self-stretch" : ""}`}
    >
      <span
        aria-hidden
        className={`col-start-1 row-start-1 aspect-4/5 w-[calc((100%-(var(--n)-1)*var(--gap))/var(--n))] ${
          besideOnPhone ? "" : "max-md:hidden"
        } ${besideOnTablet ? "" : "md:max-lg:hidden"} ${
          beside && !tall ? "" : "lg:hidden"
        }`}
      />
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col justify-between gap-5 p-4 lg:p-8">
        {children}
      </div>
    </li>
  );
}

/** The shop's next few categories, by name. */
function AlsoInTheShop({
  categories,
  narrow,
  narrowOnPhone,
  across,
}: {
  categories: StorefrontCategory[];
  narrow: boolean;
  narrowOnPhone: boolean;
  across: boolean;
}) {
  return (
    <>
      <p className="font-medium">Also in the shop</p>
      <ul
        className={
          across ? "lg:flex lg:flex-wrap lg:gap-x-10 lg:gap-y-1" : undefined
        }
      >
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              href={categoryHref(c)}
              className={`inline-flex min-h-11 items-start py-1 font-heading leading-[1.2] tracking-[-0.01em] decoration-1 underline-offset-[6px] hover:underline ${
                narrowOnPhone ? "text-[21px]" : "text-[28px]"
              } ${narrow ? "lg:text-[28px]" : "lg:text-[36px]"}`}
            >
              <span className="min-w-0 break-words">{c.name}</span>
              {c.productCount ? (
                <span className="ml-1 shrink-0 pt-1 font-sans text-[13px] leading-none tracking-normal text-muted-foreground lg:text-[15px]">
                  <span className="sr-only">, </span>
                  {c.productCount}
                  <span className="sr-only"> products</span>
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
