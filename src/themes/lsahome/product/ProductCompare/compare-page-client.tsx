"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Plus, X } from "lucide-react";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { formatBoughtBy } from "@/features/reviews/ui/bought-by";
import { optionStock } from "@/features/Products/lib/variant-options";
import { resolveColorSwatch } from "@/shared/constants/product-colors";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { wholeAmounts } from "@/shared/utils/format-money";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  MAX_COMPARED,
  addCompare,
  openCompareKind,
  removeCompare,
  selectCompareItems,
  selectCompareOpenKind,
  type CompareItem,
} from "@/store/compareSlice";
import { bedVars, button } from "../../home/bed/styles";
import { manyOf, oneOf, shortName } from "../facts/kind";
import { canDraw, sizeOptionOf } from "../facts/measure";
import { WovenLabel } from "../ProductDetails/bought-label";
import { LastingBar } from "../ProductDetails/scent-facts";
import {
  SizeDrawing,
  Tape,
  photosToCut,
  scaleFor,
} from "../ProductDetails/size-drawing";
import {
  describe,
  factRows,
  standouts,
  startingSizes,
  type Compared,
} from "./compare-facts";
import { useFullProducts } from "./use-compare";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One place in the row: a product, or the gap one was taken out of. */
type Place = {
  item: CompareItem;
  /** Null while it's being fetched, or when the shop no longer has it. */
  compared: Compared | null;
  loading: boolean;
  removed: boolean;
};

const NOT_LISTED = <span className="text-muted-foreground">Not listed</span>;

/** Towels and things that stand are drawn; a cushion or a throw is its
 *  pattern, so it is shown by its photo. */
const drawable = (c: Compared) =>
  !!c.size?.measure &&
  canDraw(c.product, c.sizes) &&
  (!c.size.measure.flat || /towel/i.test(c.product.name));

function Stage({ place, scale }: { place: Place; scale: string }) {
  const { compared, item } = place;
  const hydrated = useHydrated();
  const photo = compared?.product.images?.[0]?.src ?? item.image;

  if (compared && drawable(compared)) {
    const measure = compared.size!.measure!;
    const colour = compared.colours[0];
    return (
      <div className="@container" style={{ "--s": scale } as CSSProperties}>
        <div className="flex items-end justify-center border-b-9 border-(--shelf) px-1.5">
          <SizeDrawing
            product={compared.product}
            measure={measure}
            photos={photosToCut(compared.product, compared.variants[0]?.image?.src)}
            hex={
              colour
                ? resolveColorSwatch(colour.name, colour.hex ?? undefined, hydrated)
                : null
            }
          />
        </div>
        <div className="min-h-13.5 pt-3 text-center text-[14.5px]">
          <span
            className="mx-auto block"
            style={{ width: `calc(var(--s) * ${measure.width})` }}
          >
            <Tape on />
          </span>
          {measure.text.split(" × ")[0]}{" "}
          {measure.text.split(" ").pop()} wide
        </div>
      </div>
    );
  }
  return (
    <div className="relative aspect-square overflow-hidden rounded-xs bg-(--sand)">
      {photo ? (
        <Image
          src={photo}
          alt={item.name}
          fill
          sizes="(min-width: 768px) 22vw, 48vw"
          className="object-cover mix-blend-multiply"
        />
      ) : null}
    </div>
  );
}

function Tag({ tags }: { tags: string[] }) {
  return (
    <div className="h-10">
      {tags.length ? (
        <WovenLabel className="min-h-8.5 px-4.5 text-[12.5px] md:px-5.5 md:text-[13.5px]">
          {tags[0]}
          {tags[1] ? (
            <span className="hidden xl:inline">, {tags[1].toLowerCase()}</span>
          ) : null}
        </WovenLabel>
      ) : null}
    </div>
  );
}

function Lead({
  place,
  tags,
  price,
  onSize,
  onRemove,
}: {
  place: Place;
  tags: string[];
  price: (c: Compared) => string | null;
  onSize: (value: string) => void;
  onRemove: () => void;
}) {
  const { item, compared, loading } = place;
  return (
    <div className="text-left font-normal">
      <Tag tags={tags} />
      <div className="flex items-start justify-between gap-1.5">
        <Link
          href={`/products/${item.slug}`}
          title={item.name}
          className="flex min-h-11 items-center font-heading text-[clamp(23px,2.2vw,32px)] leading-[1.1] font-semibold underline-offset-[5px] hover:underline"
        >
          {shortName(item.name, item.kind)}
        </Link>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Take out the ${item.name}`}
          className="-mr-2.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-(--sand) hover:text-foreground"
        >
          <X className="size-4.5" />
        </button>
      </div>
      {compared ? (
        <>
          <p className="text-[21px] font-bold tracking-[-0.01em]">
            {price(compared) ?? <>&nbsp;</>}
          </p>
          <p className="min-h-6 text-[15px] text-muted-foreground">
            {compared.stock}
          </p>
          {compared.sizes.length > 1 ? (
            <SizeSelect compared={compared} onSize={onSize} />
          ) : null}
        </>
      ) : (
        <p className="text-[15px] text-muted-foreground">
          {loading ? "Loading…" : "The shop no longer sells this one."}
        </p>
      )}
    </div>
  );
}

function SizeSelect({
  compared,
  onSize,
}: {
  compared: Compared;
  onSize: (value: string) => void;
}) {
  const { product, sizes, size, item } = compared;
  const option = sizeOptionOf(product);
  return (
    <label className="relative mt-3.5 block">
      <span className="sr-only">Size of the {item.name}</span>
      <select
        value={size?.value}
        onChange={(e) => onSize(e.target.value)}
        className="h-12 w-full cursor-pointer appearance-none rounded-xs border-[1.5px] border-foreground bg-background pr-9 pl-3.5 text-base font-semibold"
      >
        {sizes.map((s) => (
          <option key={s.value} value={s.value}>
            {s.name}
            {option &&
            optionStock(product.variations, {}, option.name, s.value) === "out"
              ? " (sold out)"
              : ""}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-3.75 right-3 size-4.5"
      />
    </label>
  );
}

function BuyButton({ compared }: { compared: Compared }) {
  const { product, variants, inStock, needsPage, price, size } = compared;
  if (!inStock) {
    return (
      <Link
        href={`/products/${product.slug}`}
        className="inline-flex min-h-14 w-full items-center justify-center rounded-xs bg-foreground/10 px-3 text-center font-semibold text-muted-foreground"
      >
        Sold out
      </Link>
    );
  }
  const variant = variants.find((v) =>
    v.manage_stock ? Number(v.stock_quantity) > 0 : v.stock_status !== "outofstock",
  );
  if (needsPage) {
    return (
      <Link
        href={`/products/${product.slug}${variant ? `?variant=${variant.id}` : ""}`}
        className={cn(button, "w-full px-3")}
      >
        {needsPage}
      </Link>
    );
  }
  const option = sizeOptionOf(product);
  return (
    <AddToCartButton
      slug={product.slug}
      variantId={variant ? String(variant.id) : undefined}
      name={product.name}
      image={variant?.image?.src ?? product.images?.[0]?.src ?? null}
      unitPrice={price ?? 0}
      maxQty={variant?.manage_stock ? variant.stock_quantity : null}
      attributes={option && size ? { [option.name]: size.value } : {}}
      className={cn(button, "h-14! w-full px-3! text-base!")}
    />
  );
}

type Row = { label: string; cell: (c: Compared, i: number) => React.ReactNode };

/** The lines under the pictures, only those these products have. */
function useRows(
  all: Compared[],
  money: (amount: number) => string,
  canSee: boolean,
): Row[] {
  const hydrated = useHydrated();
  const facts = useMemo(() => factRows(all), [all]);
  const rows: Row[] = [];

  if (all.some((c) => c.size?.measure)) {
    rows.push({
      label: "Size",
      cell: ({ size }) =>
        size?.measure
          ? `${size.measure.text}${
              size.measure.full
                ? `, or ${/\((\S+)/.exec(size.measure.sentence)?.[1] ?? size.measure.full} tall with its handles`
                : ""
            }`
          : NOT_LISTED,
    });
  }
  if (all.some((c) => c.colours.length)) {
    rows.push({
      label: "Colours",
      cell: ({ colours }) =>
        colours.length ? (
          <>
            <span
              role="img"
              aria-label={colours.map((c) => c.name).join(", ")}
              className="mb-2 flex max-w-54 flex-wrap gap-1.5"
            >
              {colours.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className={cn(
                    "size-5 rounded-full ring-1 ring-foreground/25 ring-inset",
                    c.out && "opacity-35",
                  )}
                  style={{
                    backgroundColor: resolveColorSwatch(
                      c.name,
                      c.hex ?? undefined,
                      hydrated,
                    ),
                  }}
                />
              ))}
            </span>
            {colours.length < 3
              ? capital(colours.map((c) => c.name).join(" and "))
              : `${colours.length} colours`}
          </>
        ) : (
          NOT_LISTED
        ),
    });
  }
  if (all.some((c) => c.notes.length)) {
    rows.push({
      label: "Smells of",
      cell: ({ notes }) =>
        notes.length ? (
          <span className="block font-heading text-[21px] leading-[1.22] font-semibold md:text-[22px]">
            {capital(notes.join(", "))}
          </span>
        ) : (
          NOT_LISTED
        ),
    });
  }
  if (all.some((c) => c.lasting)) {
    rows.push({
      label: "Lasts",
      cell: ({ lasting }) =>
        lasting ? (
          <>
            <LastingBar lasting={lasting} />
            <span className="mt-1 block">{capital(lasting.text)}</span>
          </>
        ) : (
          NOT_LISTED
        ),
    });
  }
  for (const row of facts) {
    rows.push({
      label: row.label,
      cell: (_, i) =>
        row.values[i]?.length ? (
          <ul className="space-y-1">
            {row.values[i].map((text) => (
              <li key={text}>{capital(text)}</li>
            ))}
          </ul>
        ) : (
          NOT_LISTED
        ),
    });
  }
  if (all.some((c) => c.sizes.length > 1)) {
    rows.push({
      label: "Every size",
      cell: (c) =>
        c.sizes.length ? (
          <ul className="leading-[1.7]">
            {c.sizes.map((s) => {
              const at = describe(c.item, c.product, s.value);
              return (
                <li
                  key={s.value}
                  className={cn(
                    "flex justify-between gap-2.5",
                    !at.inStock && "text-muted-foreground",
                  )}
                >
                  <span>{s.name || "One size"}</span>
                  <span>
                    {!at.inStock
                      ? "Sold out"
                      : canSee && at.price
                        ? money(at.price)
                        : "In stock"}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          "One size"
        ),
    });
  }
  if (all.some((c) => c.product.bought_by)) {
    rows.push({
      label: "Bought by",
      cell: ({ product }) =>
        product.bought_by ? (
          `${formatBoughtBy(product.bought_by)} customers`
        ) : (
          <span className="text-muted-foreground">No number yet</span>
        ),
    });
  }
  return rows;
}

const gap =
  "flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xs border-[1.5px] border-dashed border-foreground/35 p-4 text-center leading-[1.35] font-semibold hover:border-solid hover:border-foreground";

export function ComparePageClient() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCompareItems);
  const openKind = useAppSelector(selectCompareOpenKind);
  const hydrated = useHydrated();
  const display = useDisplayMoney();
  const { canSee } = useCanSeePrice();
  /** Taken out during this visit, so each can go back where it was. */
  const [removed, setRemoved] = useState<CompareItem[]>([]);
  const [picked, setPicked] = useState<Record<string, string>>({});
  /** On a phone, the two that are side by side. */
  const [pair, setPair] = useState<string[]>([]);

  const money = (amount: number) => wholeAmounts(display(amount));

  const gone = removed.filter((r) => !items.some((i) => i.slug === r.slug));
  const everything = [...items, ...gone].sort((a, b) => a.addedAt - b.addedAt);
  const kinds = [
    ...new Map(everything.map((i) => [i.kind.id, i.kind])).values(),
  ];
  // Taking out the last basket leaves the baskets open, to put one back.
  const [lastKind, setLastKind] = useState<string | null>(null);
  const kind =
    kinds.find((k) => k.id === (lastKind ?? openKind)) ?? kinds[0] ?? null;

  const shown = everything.filter((i) => i.kind.id === kind?.id);
  const queries = useFullProducts(
    shown.map((i) => i.slug),
    hydrated,
  );
  const products = queries.flatMap((q) => (q.data ? [q.data] : []));
  const start = startingSizes(products);

  const places: Place[] = shown.map((item, i) => {
    const product = queries[i]?.data;
    return {
      item,
      compared: product
        ? describe(item, product, picked[item.slug] ?? start[item.slug])
        : null,
      loading: !!queries[i]?.isPending,
      removed: gone.some((g) => g.slug === item.slug),
    };
  });
  const here = places.filter((p) => !p.removed);
  const compared = here.flatMap((p) => (p.compared ? [p.compared] : []));
  const rows = useRows(compared, money, canSee);

  // Until the browser's list is read there is no telling whether it's
  // empty, so the heading stands alone.
  if (!hydrated || !kind) {
    return (
      <div className="mx-auto w-[95%] max-w-352 py-20 text-center">
        <h1 className="font-heading text-4xl font-semibold md:text-5xl">
          Compare
        </h1>
        {hydrated ? (
          <>
            <p className="mt-4 text-muted-foreground">
              Nothing to compare yet. Tick Compare on any two products of the
              same kind and they’ll wait for you here.
            </p>
            <Link href="/shop" className={cn(button, "mt-8 md:w-auto")}>
              Continue shopping
            </Link>
          </>
        ) : null}
      </div>
    );
  }

  const tags = standouts(compared);
  const tagsOf = (p: Place) =>
    p.compared ? (tags[compared.indexOf(p.compared)] ?? []) : [];
  const scale = scaleFor(
    compared.flatMap((c) =>
      drawable(c) ? c.sizes.flatMap((s) => s.measure ?? []) : [],
    ).reduce<Parameters<typeof scaleFor>[0]>(
      // One picture to a column, so the widest and the tallest decide.
      (most, m) => {
        const w = Math.max(most[0]?.width ?? 0, m.width);
        const h = Math.max(
          most[0]?.full ?? most[0]?.height ?? 0,
          m.full ?? m.height,
        );
        return [{ ...m, width: w, height: h, full: null }];
      },
      [],
    ),
    { gap: 0, largest: 5.2, tallest: 300 },
  );
  const price = (c: Compared) =>
    canSee && c.price
      ? `${c.priceFrom ? "From " : ""}${money(c.price)}`
      : null;

  const takeOut = (item: CompareItem) => {
    setLastKind(item.kind.id);
    setRemoved((r) => [...r.filter((x) => x.slug !== item.slug), item]);
    dispatch(removeCompare({ slug: item.slug }));
  };
  const putBack = (item: CompareItem) => {
    dispatch(addCompare(item));
    setRemoved((r) => r.filter((x) => x.slug !== item.slug));
  };
  const setSize = (slug: string, value: string) =>
    setPicked((p) => ({ ...p, [slug]: value }));

  const room = here.length < MAX_COMPARED;
  const add = (
    <Link href={kind.href} className={cn(gap, "min-h-42.5")}>
      <Plus aria-hidden className="size-5.5" />
      Add another {oneOf(kind)}
    </Link>
  );
  const back = (item: CompareItem, className: string) => (
    <button
      type="button"
      onClick={() => putBack(item)}
      className={cn(gap, className)}
    >
      <Plus aria-hidden className="size-5" />
      Put {shortName(item.name, item.kind)} back
    </button>
  );

  const two = [
    ...pair.filter((slug) => here.some((p) => p.item.slug === slug)),
    ...here.map((p) => p.item.slug).filter((slug) => !pair.includes(slug)),
  ].slice(0, 2);
  // In the order they stand, not the order they were tapped.
  const side = here.filter((p) => two.includes(p.item.slug));

  return (
    <div
      style={bedVars}
      className="px-(--pad) pt-[clamp(26px,3.2vw,50px)] pb-[clamp(44px,5vw,80px)]"
    >
      <h1 className="font-heading text-[clamp(44px,5vw,76px)] leading-none font-semibold tracking-[-0.015em]">
        Compare
      </h1>

      <div
        role="group"
        aria-label="What you’re comparing"
        className="no-scrollbar mt-[clamp(12px,1.6vw,24px)] flex gap-x-[clamp(18px,2.2vw,34px)] overflow-x-auto border-b border-border"
      >
        {kinds.map((k) => {
          const on = k.id === kind.id;
          return (
            <button
              key={k.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setLastKind(k.id);
                dispatch(openCompareKind(k.id));
              }}
              className={cn(
                "-mb-px flex min-h-13.5 cursor-pointer items-center gap-2.25 border-b-[2.5px] border-transparent text-[15.5px] font-semibold whitespace-nowrap text-muted-foreground md:text-[17px]",
                on && "border-foreground text-foreground",
              )}
            >
              {capital(manyOf(k))}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 text-center text-[13.5px] leading-6 text-foreground",
                  on ? "bg-(--tape)" : "bg-foreground/8",
                )}
              >
                {items.filter((i) => i.kind.id === k.id).length}
              </span>
            </button>
          );
        })}
      </div>

      {/* From tablets up: everything side by side. */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-225 table-fixed border-separate border-spacing-0 text-left">
          <caption className="sr-only">
            Your {manyOf(kind)}, side by side
          </caption>
          <thead>
            <tr>
              <td className="w-[13%]" />
              {places.map((place) => (
                <td
                  key={place.item.slug}
                  className="pt-[clamp(20px,2.4vw,38px)] pr-[clamp(14px,2.1vw,32px)] align-bottom"
                >
                  {place.removed ? (
                    back(place.item, "min-h-42.5")
                  ) : (
                    <Stage place={place} scale={scale} />
                  )}
                </td>
              ))}
              {room && places.length < MAX_COMPARED ? (
                <td className="pt-[clamp(20px,2.4vw,38px)] align-bottom">
                  {add}
                </td>
              ) : null}
            </tr>
            <tr>
              <td />
              {places.map((place) => (
                <th
                  key={place.item.slug}
                  scope="col"
                  className="pt-4 pr-[clamp(14px,2.1vw,32px)] pb-5.5 align-top"
                >
                  {place.removed ? null : (
                    <Lead
                      place={place}
                      tags={tagsOf(place)}
                      price={price}
                      onSize={(v) => setSize(place.item.slug, v)}
                      onRemove={() => takeOut(place.item)}
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <th
                  scope="row"
                  className="border-t border-border py-4.25 pr-4 text-[15px] font-normal text-muted-foreground"
                >
                  {row.label}
                </th>
                {places.map((place) => (
                  <td
                    key={place.item.slug}
                    className="border-t border-border py-4.25 pr-[clamp(14px,2.1vw,32px)]"
                  >
                    {!place.removed && place.compared
                      ? row.cell(place.compared, compared.indexOf(place.compared))
                      : null}
                  </td>
                ))}
                {room && places.length < MAX_COMPARED ? (
                  <td className="border-t border-border" />
                ) : null}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="border-t border-border" />
              {places.map((place) => (
                <td
                  key={place.item.slug}
                  className="border-t border-border pt-5 pr-[clamp(14px,2.1vw,32px)]"
                >
                  {!place.removed && place.compared ? (
                    <BuyButton compared={place.compared} />
                  ) : null}
                </td>
              ))}
              {room && places.length < MAX_COMPARED ? (
                <td className="border-t border-border" />
              ) : null}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* On a phone: two at a time, chosen from the row at the top. */}
      <div className="md:hidden">
        {here.length > 2 || gone.length ? (
          <>
            <p className="mt-5 font-semibold">
              {here.length > 2
                ? "Tap the two you want side by side"
                : `Your ${manyOf(kind)}`}
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {places.map((place) => {
                const { item } = place;
                if (place.removed) {
                  return (
                    <div key={item.slug}>{back(item, "h-24 p-2 text-sm")}</div>
                  );
                }
                const on = two.includes(item.slug);
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      if (!on) setPair([two[1] ?? two[0], item.slug]);
                    }}
                    className={cn(
                      "flex h-24 min-w-0 cursor-pointer flex-col items-center justify-end gap-1.25 rounded-xs border-[1.5px] border-border px-1 py-2 text-center text-[13.5px] leading-[1.2] font-semibold",
                      on && "border-foreground bg-(--sand)",
                    )}
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        width={58}
                        height={54}
                        className="h-13.5 w-14.5 object-contain mix-blend-multiply"
                      />
                    ) : null}
                    <span className="w-full truncate">
                      {shortName(item.name, item.kind)}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
        {room ? (
          <Link
            href={kind.href}
            className="mt-1.5 inline-flex min-h-11 items-center font-semibold underline underline-offset-[5px]"
          >
            Add another {oneOf(kind)}
          </Link>
        ) : null}

        <div className="mt-5 grid grid-cols-2 items-end gap-x-4">
          {side.map((place) => (
            <Stage key={place.item.slug} place={place} scale={scale} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-4 pt-4 pb-4.5">
          {side.map((place) => (
            <Lead
              key={place.item.slug}
              place={place}
              tags={tagsOf(place)}
              price={price}
              onSize={(v) => setSize(place.item.slug, v)}
              onRemove={() => takeOut(place.item)}
            />
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.label} className="border-t border-border pt-3.5 pb-4">
            <p className="mb-1.25 text-[14.5px] text-muted-foreground">
              {row.label}
            </p>
            <div className="grid grid-cols-2 gap-x-4 text-[15px]">
              {side.map((place) => (
                <div key={place.item.slug} className="min-w-0">
                  {place.compared
                    ? row.cell(place.compared, compared.indexOf(place.compared))
                    : null}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-x-4 border-t border-border pt-4.5">
          {side.map((place) =>
            place.compared ? (
              <BuyButton key={place.item.slug} compared={place.compared} />
            ) : (
              <span key={place.item.slug} />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
