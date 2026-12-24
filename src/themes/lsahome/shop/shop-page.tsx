"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { bedVars, button, h2, productGrid, textLink } from "../home/bed/styles";
import { SORTS, type Row } from "../collections/category/rows";
import { useHeaderHeight } from "../layout/use-header-height";
import { ItemCard } from "../product/ProductCard/item-card";
import { ProductCardSkeleton } from "../product/ProductCard/product-card-skeleton";
import { ALL, isWide, type ShopData } from "./catalogue";
import { ShopBoard } from "./shop-board";
import { StayLink } from "./stay-link";
import { useShop, type Section, type Shop } from "./use-shop";

/** How many there are, and the order they come in. */
function Bar({ shop }: { shop: Shop }) {
  const { total, picked, waiting, pick, sort, inStock } = shop;
  return (
    <div className="z-30 flex min-h-14 items-center gap-x-3.5 border-b bg-background px-(--pad) [top:var(--header)] md:sticky md:min-h-15 md:gap-x-6.5">
      <div className="flex flex-1 items-center gap-x-3 font-semibold whitespace-nowrap md:gap-x-4 md:text-[17px]">
        <p role="status">
          {waiting
            ? "Looking…"
            : `${total} ${total === 1 ? "piece" : "pieces"}`}
        </p>
        {picked ? (
          <button
            type="button"
            onClick={shop.clear}
            className={cn(textLink, "cursor-pointer text-[15px]")}
          >
            <span className="max-md:hidden">Start again</span>
            <span className="md:hidden">Clear</span>
          </button>
        ) : null}
      </div>
      <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 text-[14.5px] whitespace-nowrap md:gap-2.5 md:text-[15px]">
        <span>
          In stock<span className="max-md:sr-only"> only</span>
        </span>
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => pick({ stock: e.target.checked ? "1" : null })}
          className="size-5 cursor-pointer accent-primary"
        />
      </label>
      <label className="inline-flex min-h-12 items-center gap-2.5 text-[14.5px] whitespace-nowrap md:text-[15px]">
        <span className="max-md:sr-only">Sort by</span>
        <select
          value={sort.key}
          onChange={(e) =>
            pick({
              sort: e.target.value === SORTS[0].key ? null : e.target.value,
            })
          }
          className="h-9 cursor-pointer border-b-[1.5px] border-foreground bg-transparent pr-1 font-semibold max-md:max-w-26"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

// Picking a colour above starts every card on it.
const keyOf = ({ item, shade }: Row) =>
  `${item.product.id} ${shade?.name ?? ""}`;

/** A department: its photo, and a few of its products beside it. */
function DepartmentSection({
  section: { department: d, rows, count },
  side,
  first,
  onAll,
}: {
  section: Section;
  /** Where the photo stands. Null when there are too few to stand beside. */
  side: "left" | "right" | "wide" | null;
  first: boolean;
  onAll: () => void;
}) {
  const all = { href: d.href, onGo: onAll };
  const shown = side === "wide" ? 8 : 4;
  return (
    <section className="px-(--pad) pt-9 md:pt-[clamp(34px,3.7vw,58px)]">
      <div className="mb-[clamp(14px,1.5vw,24px)] flex items-end justify-between gap-4">
        <h2 className={h2}>{d.name}</h2>
        {count > shown ? (
          <StayLink
            {...all}
            aria-label={`See all ${count} in ${d.name}`}
            className={cn(textLink, "shrink-0")}
          >
            See all {count}
          </StayLink>
        ) : null}
      </div>
      <ul className={productGrid}>
        {side && d.photo ? (
          <li
            className={cn(
              "col-span-full",
              side === "left" && "md:col-span-2 md:row-span-2",
              side === "right" &&
                "md:col-span-2 md:col-start-3 md:row-span-2 md:row-start-1",
            )}
          >
            <StayLink
              {...all}
              tabIndex={-1}
              aria-hidden
              className={cn(
                "group relative block aspect-5/4 h-full w-full overflow-hidden rounded-[3px] bg-(--sand)",
                side === "wide" ? "md:aspect-3/1" : "md:aspect-auto",
              )}
            >
              <Image
                src={d.photo.src}
                alt=""
                fill
                priority={first}
                sizes={
                  side === "wide" ? "92vw" : "(min-width: 768px) 46vw, 92vw"
                }
                style={{ objectPosition: d.photo.focus }}
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </StayLink>
          </li>
        ) : null}
        {rows.slice(0, shown).map((row) => (
          <li key={keyOf(row)} className="min-w-0">
            <ItemCard
              item={row.item}
              shade={row.shade}
              name={row.item.product.name}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Puts each department's photo on the side the one before it wasn't. */
function sidesOf(sections: Section[]) {
  let narrow = 0;
  return sections.map(({ rows, count }, i) => {
    if (rows.length < 4) return null;
    if (isWide(i, count) && rows.length >= 8) return "wide" as const;
    return narrow++ % 2 ? ("right" as const) : ("left" as const);
  });
}

/**
 * Everything the shop sells, asked for in a sentence and answered by
 * department. A category, or an order to sort by, makes it one list.
 */
export function ShopPage({
  data,
  largePhotos,
}: {
  data: ShopData;
  largePhotos: boolean;
}) {
  const shop = useShop(data, largePhotos);
  const { sections, rows, large, waiting, byDepartment, place } = shop;
  const header = useHeaderHeight();
  const top = useRef<HTMLDivElement>(null);

  // "See all" further down starts the shopper at the top of that list.
  const asked = useRef(false);
  useEffect(() => {
    if (!asked.current) return;
    asked.current = false;
    top.current?.scrollIntoView({ block: "start" });
    top.current?.focus({ preventScroll: true });
  }, [place]);
  const seeAll = (slug: string) => {
    asked.current = true;
    shop.pick({ in: slug }, true);
  };

  const sides = sidesOf(sections);
  const empty = !waiting && !shop.total;

  return (
    <div
      style={{ ...bedVars, "--header": `${header}px` } as CSSProperties}
      className="leading-[1.6] text-foreground"
    >
      <ShopBoard shop={shop} data={data} />
      <div
        ref={top}
        tabIndex={-1}
        className="scroll-mt-(--header) outline-none"
      >
        <Bar shop={shop} />

        {waiting && !shop.failed ? (
          <div
            aria-busy
            className={cn(productGrid, "px-(--pad) pt-4.5 md:pt-7.5")}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : null}

        {sections.map((section, i) => (
          <DepartmentSection
            key={section.department.slug}
            section={section}
            side={sides[i]}
            first={i === 0}
            onAll={() => seeAll(section.department.slug)}
          />
        ))}

        {!byDepartment && rows.length ? (
          <ul
            className={cn(
              productGrid,
              "px-(--pad) pt-5 md:pt-[clamp(20px,2.2vw,34px)]",
            )}
          >
            {rows.map((row, i) => (
              <li
                key={keyOf(row)}
                className={cn(
                  "min-w-0",
                  large.has(i) && "col-span-2 md:row-span-2",
                  large.has(i) && i > 0 && "md:col-start-3",
                )}
              >
                <ItemCard
                  item={row.item}
                  shade={row.shade}
                  name={row.item.product.name}
                  heading="h2"
                  large={large.has(i)}
                  priority={i === 0}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-col items-center gap-3 px-(--pad) pt-[clamp(40px,4.4vw,68px)] pb-[clamp(52px,5.4vw,84px)] text-center">
        {shop.failed && waiting ? (
          <p>
            The shop didn’t load.{" "}
            <button
              type="button"
              onClick={() => shop.retry()}
              className={cn(textLink, "cursor-pointer")}
            >
              Try again
            </button>
          </p>
        ) : empty ? (
          <>
            <p className="font-heading text-[28px] leading-tight font-semibold">
              Nothing like that in the shop
            </p>
            <button
              type="button"
              onClick={shop.clear}
              className={cn(textLink, "cursor-pointer")}
            >
              Start again
            </button>
          </>
        ) : waiting ? null : byDepartment ? (
          <StayLink
            href={`/shop?in=${ALL}`}
            onGo={() => seeAll(ALL)}
            className={cn(button, "md:min-w-75")}
          >
            See all {shop.total} in one list
          </StayLink>
        ) : shop.left > 0 ? (
          <button
            type="button"
            onClick={shop.more}
            className={cn(button, "md:min-w-75")}
          >
            {shop.next < shop.left
              ? `Show ${shop.next} more`
              : `Show the other ${shop.left}`}
          </button>
        ) : null}
      </div>
    </div>
  );
}
