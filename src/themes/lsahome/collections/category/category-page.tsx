"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import type { FacadeComponents } from "@/themes/theme-client-context";
import { CategoryAfterContent } from "@/features/Collections/ui/category-after-content";
import { wholeAmounts } from "@/shared/utils/format-money";
import { cn } from "@/lib/utils";
import { bedVars, button, h2, textLink } from "../../home/bed/styles";
import { SizePicker } from "../../home/bed/size-picker";
import { oneOf } from "../../product/facts/kind";
import { Breadcrumb } from "../breadcrumb";
import { CategoryCard } from "./category-card";
import { crumbsOf, nearby, type Tile } from "./nearby";
import { SORTS, useCategoryList, type CategoryList } from "./use-category-list";

/** How far down the screen the shop's own header reaches as it follows. */
function useHeaderHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const watch = new ResizeObserver(() => setHeight(header.offsetHeight));
    watch.observe(header);
    return () => watch.disconnect();
  }, []);
  return height;
}

/**
 * What the products are called here. A page where nearly every name ends
 * with the category, "Freeda Throw Blanket", needn't say it on each card.
 */
function useNames(category: { name: string }, list: CategoryList["rows"]) {
  return useMemo(() => {
    const kind = oneOf(category).replace(/[^a-z0-9 ]/g, ".");
    const end = new RegExp(`\\s+${kind}s?$`, "i");
    const same = list.filter((r) => end.test(r.item.product.name)).length;
    const short = kind.includes(" ") && same >= list.length * 0.9;
    return (name: string) =>
      short ? name.replace(end, "").trim() || name : name;
  }, [category, list]);
}

/** One line of colours. Picking one leaves only what comes in it. */
function ColourRow({ list, total }: { list: CategoryList; total: number }) {
  const { families, family, pick } = list;
  const row = useRef<HTMLDivElement>(null);
  // On a phone the colour the page opens with can be off to the right.
  useEffect(() => {
    const picked = row.current?.querySelector<HTMLElement>(
      "[aria-pressed=true]",
    );
    if (row.current && picked)
      row.current.scrollLeft =
        picked.offsetLeft - (row.current.offsetWidth - picked.offsetWidth) / 2;
  }, []);
  const dot =
    "block size-9 rounded-full ring-1 ring-foreground/20 ring-inset md:size-6.5";
  const option = (on: boolean) =>
    cn(
      "group/colour flex shrink-0 cursor-pointer items-center max-md:min-w-16 max-md:flex-col max-md:gap-1.75 max-md:px-1.5 max-md:pt-2 max-md:text-sm md:min-h-12 md:gap-2.5 md:text-base",
      on && "font-semibold",
    );
  const ring = (on: boolean) =>
    on && "outline-2 outline-offset-3 outline-foreground";
  const line = (on: boolean) =>
    cn(
      "border-b-2 leading-normal whitespace-nowrap",
      on
        ? "border-foreground"
        : "border-transparent group-hover/colour:border-(--tape)",
    );

  return (
    <div
      ref={row}
      role="group"
      aria-label="Colour"
      className="relative flex gap-x-1 px-[calc(var(--pad)-8px)] pt-1 pb-3 max-md:overflow-x-auto max-md:[scrollbar-width:none] md:flex-wrap md:gap-x-[clamp(16px,1.9vw,30px)] md:px-(--pad) md:pt-[clamp(6px,.9vw,14px)] md:pb-[clamp(12px,1.3vw,20px)]"
    >
      <button
        type="button"
        aria-pressed={!family}
        onClick={() => pick({ colour: null })}
        className={option(!family)}
      >
        <span
          aria-hidden
          className={cn(
            dot,
            "grid place-items-center bg-background text-sm font-semibold md:hidden",
            ring(!family),
          )}
        >
          {total}
        </span>
        <span className={line(!family)}>All</span>
      </button>
      {families.map((f) => {
        const on = f === family;
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={on}
            onClick={() => pick({ colour: on ? null : f.key })}
            className={option(on)}
          >
            <span
              className={cn(dot, ring(on))}
              style={{ backgroundColor: f.hex }}
            />
            <span className={line(on)}>{f.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A filter with a few answers, written as a sentence would be. */
function Choice({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: string;
  options: { key: string; label: string }[];
  onPick: (key: string) => void;
}) {
  return (
    <label className="inline-flex min-h-12 items-center gap-2.5 text-[15px] max-md:justify-between">
      {label}
      <select
        value={value}
        onChange={(e) => onPick(e.target.value)}
        className="h-9 cursor-pointer border-b-[1.5px] border-foreground bg-transparent pr-1 font-semibold max-md:min-w-40 md:max-w-36"
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** How many there are, and what they can be narrowed and sorted by. */
function Bar({ list, many }: { list: CategoryList; many: string }) {
  const money = useDisplayMoney();
  const [open, setOpen] = useState(false);
  const { family, found, total, narrowed, pick, waiting } = list;
  const noun = (n: number) => (n === 1 ? oneOf({ name: many }) : many);

  return (
    <div className="z-30 flex md:sticky flex-wrap items-center gap-x-6.5 border-b bg-background px-(--pad) [top:var(--header)]">
      <div className="flex min-h-14.5 flex-1 flex-wrap items-center gap-x-4 py-2 text-[17px] font-semibold md:min-h-15">
        <p role="status" className="whitespace-nowrap">
          {narrowed && waiting ? (
            "Looking through them all"
          ) : (
            <>
              {narrowed ? found : total} {noun(narrowed ? found : total)}
              {family ? (
                <span className="max-md:hidden">
                  {" "}
                  in {family.label.toLowerCase().replace("&", "and")}
                </span>
              ) : null}
            </>
          )}
        </p>
        {narrowed ? (
          <button
            type="button"
            onClick={list.clear}
            className={cn(textLink, "cursor-pointer text-[15px]")}
          >
            Clear
          </button>
        ) : null}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="category-filters"
        onClick={() => setOpen(!open)}
        className={cn(textLink, "cursor-pointer font-normal md:hidden")}
      >
        Filter and sort
      </button>
      <div
        id="category-filters"
        className={cn(
          "gap-x-6.5 md:flex md:flex-wrap md:items-center",
          open
            ? "flex w-full flex-col border-t py-1 md:w-auto md:border-0 md:py-0"
            : "hidden",
        )}
      >
        {list.someOut ? (
          <label className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 text-[15px] max-md:justify-between">
            In stock only
            <input
              type="checkbox"
              checked={list.inStock}
              onChange={(e) => pick({ stock: e.target.checked ? "1" : null })}
              className="size-5 cursor-pointer accent-primary"
            />
          </label>
        ) : null}
        {list.sizes.length ? (
          <Choice
            label="Size"
            value={list.size ?? ""}
            options={[
              { key: "", label: "Any" },
              ...list.sizes.map((s) => ({ key: s, label: s })),
            ]}
            onPick={(size) => pick({ size })}
          />
        ) : null}
        {list.steps.length ? (
          <Choice
            label="Price"
            value={String(list.max ?? "")}
            options={[
              { key: "", label: "Any" },
              ...list.steps.map((n) => ({
                key: String(n),
                label: `Up to ${wholeAmounts(money(n))}`,
              })),
            ]}
            onPick={(price) => pick({ price })}
          />
        ) : null}
        <Choice
          label="Sort by"
          value={list.sort.key}
          options={SORTS}
          onPick={(sort) => pick({ sort: sort === SORTS[0].key ? null : sort })}
        />
      </div>
    </div>
  );
}

function Nearby({ name, tiles }: { name: string; tiles: Tile[] }) {
  return (
    <section className="bg-(--sand) px-(--pad) py-[clamp(40px,4.4vw,68px)]">
      <h2 className={h2}>More in {name}</h2>
      <ul
        className={cn(
          "mt-[clamp(18px,2vw,30px)] grid grid-cols-2 gap-x-[clamp(12px,1.5vw,22px)] gap-y-6",
          tiles.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4",
        )}
      >
        {tiles.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-[3px] bg-background">
                <Image
                  src={t.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 31vw, 46vw"
                  className={cn(
                    "transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.035] motion-reduce:transition-none",
                    t.cutOut ? "object-contain p-[9%]" : "object-cover",
                  )}
                />
              </span>
              <h3 className="mt-3 font-heading text-[25px] leading-[1.08] font-semibold tracking-[-0.005em] underline-offset-4 group-hover:underline md:text-[clamp(25px,2.1vw,32px)]">
                {t.name}
              </h3>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A category: a line of plain colours to pick from, one price for the
 * shopper's own bed size where that matters, and the photos large.
 */
export function CategoryPage({
  category,
  products,
  collectionsConfig,
  categories = [],
}: React.ComponentProps<FacadeComponents["CollectionPageClient"]>) {
  const ui = collectionsConfig?.ui;
  const slug = category.slug;
  const known = categories.find((c) => c.slug === slug);
  const top = useRef<HTMLDivElement>(null);
  const list = useCategoryList({
    slug,
    first: products,
    count: known?.productCount,
    largePhotos: ui?.largePhotos !== false,
    top,
  });
  const { rows, large, left, next, bedSized, total } = list;
  const header = useHeaderHeight();
  const nameOf = useNames(category, rows);

  // "27 throw blankets", but "131 products" in Living.
  const many =
    /s$/i.test(category.name) &&
    !/[&,]/.test(category.name) &&
    !known?.hasChildren
      ? category.name.toLowerCase()
      : "products";
  const more = ui?.nearby === false ? null : nearby(categories, slug);
  const text = category.metaDescription ?? category.description;
  const colours = ui?.colourRow !== false && list.families.length > 0;

  return (
    <div
      style={{ ...bedVars, "--header": `${header}px` } as CSSProperties}
      className="leading-[1.6] text-foreground"
    >
      <section className="relative isolate bg-(--sand) pt-[clamp(10px,1vw,16px)]">
        <div
          aria-hidden
          // The brand's contour lines, in clay on sand.
          className="absolute inset-0 -z-10 bg-(--tape) opacity-35 mask-[url(/images/lsahome/contour-lines.svg)] mask-cover mask-center"
        />
        <div
          className={cn(
            "flex flex-wrap items-end justify-between gap-x-10 gap-y-3.5 px-(--pad)",
            !colours && "pb-[clamp(16px,1.6vw,24px)]",
          )}
        >
          <div className="[&_nav]:mb-2 max-md:[&_nav]:hidden">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                ...crumbsOf(categories, slug),
                { label: category.name },
              ]}
            />
            <h1 className="font-heading text-[42px] leading-[0.98] font-semibold tracking-[-0.015em] text-balance lining-nums md:text-[clamp(42px,4.5vw,68px)]">
              {category.name}
            </h1>
            {text ? <p className="mt-2.5 max-w-2xl">{text}</p> : null}
          </div>
          {bedSized ? (
            <div className="flex items-end gap-x-6.5 max-md:w-full max-md:flex-col max-md:items-stretch">
              <p className="text-[15px] leading-snug text-muted-foreground md:w-20 md:pb-5.5">
                Prices for your bed
              </p>
              <SizePicker className="xl:gap-2.5 xl:[--u:0.234] [&>button]:xl:min-h-26" />
            </div>
          ) : null}
        </div>
        {colours ? <ColourRow list={list} total={total} /> : null}
      </section>

      <div ref={top} className="scroll-mt-(--header)">
        <Bar list={list} many={many} />
        {rows.length ? (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6.5 px-(--pad) pt-4.5 md:grid-cols-4 md:gap-x-[clamp(12px,1.5vw,22px)] md:gap-y-[clamp(30px,3vw,44px)] md:pt-[clamp(18px,2vw,30px)]">
            {rows.map((row, i) => (
              <li
                // Picking a colour above starts every card on it.
                key={`${row.item.product.id} ${row.shade?.name ?? ""}`}
                className={cn(
                  "min-w-0",
                  large.has(i) && "col-span-2 md:row-span-2",
                  large.has(i) && i > 0 && "md:col-start-3",
                )}
              >
                <CategoryCard
                  row={row}
                  name={nameOf(row.item.product.name)}
                  sizeName={bedSized ? list.bedSize.name : null}
                  large={large.has(i)}
                  priority={i === 0}
                />
              </li>
            ))}
          </ul>
        ) : list.waiting ? null : (
          <div className="px-(--pad) pt-10 text-center">
            <p className="font-heading text-[28px] leading-tight font-semibold">
              {list.narrowed ? "Nothing like that here" : "Nothing here yet"}
            </p>
            {list.narrowed ? (
              <button
                type="button"
                onClick={list.clear}
                className={cn(textLink, "cursor-pointer")}
              >
                Show all {total} {many}
              </button>
            ) : (
              <Link href="/shop" className={textLink}>
                See the whole shop
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-center px-(--pad) pt-[clamp(34px,3.4vw,52px)] pb-[clamp(48px,5.4vw,84px)] empty:pt-0">
        {list.failed ? (
          <p>
            The rest didn’t load.{" "}
            <button
              type="button"
              onClick={() => list.retry()}
              className={cn(textLink, "cursor-pointer")}
            >
              Try again
            </button>
          </p>
        ) : left > 0 ? (
          <button
            type="button"
            onClick={list.more}
            disabled={list.waiting}
            className={cn(button, "md:min-w-75")}
          >
            {next < left ? `Show ${next} more` : `Show the other ${left}`}
          </button>
        ) : null}
      </div>

      {category.afterContentHtml ? (
        <div className="border-t px-(--pad) pt-8 pb-14">
          <CategoryAfterContent
            html={category.afterContentHtml}
            ui={ui}
            className="mt-0"
          />
        </div>
      ) : null}

      {more ? <Nearby {...more} /> : null}
    </div>
  );
}
