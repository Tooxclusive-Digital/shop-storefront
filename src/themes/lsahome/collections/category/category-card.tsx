"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Plus, Scale } from "lucide-react";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { wholeAmounts } from "@/shared/utils/format-money";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cn } from "@/lib/utils";
import { hasEnough } from "../../home/bed/bed-product";
import { ColorDots, useBedPrices } from "../../home/bed/ui";
import { useBedBag } from "../../home/bed/use-bed-bag";
import { useCompareToggle } from "../../product/ProductCompare/use-compare";
import { QuickViewDialog } from "../../product/ProductQuickView/quick-view-modal";
import { offerOf, photoFor, startingOn, type Shade } from "./offer";
import type { Row } from "./use-category-list";

const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

const DOTS = 6;
const words = new Intl.ListFormat("en-GB", { type: "conjunction" });

/** A round button on the photo. Always there where nothing can hover. */
const onPhoto =
  "opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 touch:opacity-100";

/**
 * One product in a category: its photo, one price, and its colours to try.
 * It can go in the bag from here once there is nothing left to choose.
 */
export function CategoryCard({
  row,
  name,
  sizeName,
  large = false,
  priority = false,
}: {
  row: Row;
  name: string;
  /** The bed size every price is for, "King", when there is one. */
  sizeName: string | null;
  large?: boolean;
  priority?: boolean;
}) {
  const { item, size } = row;
  const { product, bed, shades, sizes } = item;
  const dispatch = useAppDispatch();
  const money = useDisplayMoney();
  const { canSee, rule, isLoggedIn } = useCanSeePrice();
  const { sells } = useBedPrices();
  const { addAll, adding } = useBedBag();
  const [picked, setPicked] = useState<Shade | null>(row.shade);
  const [open, setOpen] = useState(false);
  const quickView = useAppSelector(
    (s) => s.runtimeConfig.features.quickViewEnabled,
  );
  const saves = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );

  const offer = offerOf(item, picked, size);
  const { only } = offer;
  const photo = photoFor(item, picked);
  const compare = useCompareToggle({
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: item.photo,
    categories: product.categories,
  });
  // Its page and the quick view open on what the card shows: the colour
  // picked, and the size the price is for.
  const start =
    offer.variants.find((v) => hasEnough(v, bed.moq)) ?? offer.variants[0];
  const href = `/products/${product.slug}${start && (picked || size) ? `?variant=${start.id}` : ""}`;

  const shown = (n: number) => wholeAmounts(money(n));
  const whole =
    only && product.variations?.find((v) => String(v.id) === only.id);
  const before = Number(whole ? whole.regular_price : 0);
  const inSize = size && sizeName && sizes.length ? sizeName : null;
  const price = offer.notMade
    ? `Not made in ${inSize ?? "this size"}`
    : !offer.low
      ? "Price unavailable"
      : `${offer.high > offer.low ? "From " : ""}${shown(offer.low)}`;

  // The first few colours, and the one picked wherever it is.
  const colours = shades.filter((s) => s.hex);
  const few = colours.slice(0, DOTS);
  if (picked?.hex && !few.includes(picked)) few.push(picked);
  const others = shades.length - few.length;
  const note = offer.notMade
    ? `Comes in ${words.format(sizes.map((s) => s.name))} only`
    : picked
      ? picked.name
      : !few.length
        ? others > 1
          ? `${others} designs`
          : ""
        : others > 0
          ? `and ${others} more`
          : "";

  const toChoose =
    shades.length > 1 && !picked
      ? "colour"
      : bed.sizeOption
        ? "size"
        : "option";
  const buys = !!only && hasEnough(only, bed.moq) && only.price > 0;
  const action =
    !sells || offer.soldOut || offer.notMade
      ? null
      : buys
        ? inSize
          ? `Add ${inSize} to cart`
          : "Add to cart"
        : offer.variants.length > 1 && quickView
          ? `Choose a${toChoose === "option" ? "n" : ""} ${toChoose}`
          : null;

  const viewed = () =>
    dispatch(
      addRecentlyViewed({
        id: product.id,
        slug: product.slug,
        name: product.name,
        regularPrice: product.regular_price ?? null,
        salePrice: product.sale_price ?? null,
        onSale: product.on_sale ?? false,
        image: item.photo,
        priceHtml: product.price_html ?? null,
        averageRating: Number(product.average_rating ?? 0),
        ratingCount: product.rating_count ?? 0,
        colors: shades.map(({ name, image, hex }) => ({ name, image, hex })),
      }),
    );

  const tag = offer.soldOut
    ? "Sold out"
    : before > (only?.price ?? before) || (!only && product.on_sale)
      ? "Sale"
      : product.tags?.[0]?.name;

  // On the photo, or beside the price where the photo is small.
  const comparing = (className: string) => (
    <button
      type="button"
      title={compare.compared ? "Remove from compare" : "Compare"}
      aria-label={`Compare ${product.name}`}
      aria-pressed={compare.compared}
      onClick={compare.toggle}
      onPointerEnter={compare.prepare}
      onFocus={compare.prepare}
      className={cn(
        "grid shrink-0 cursor-pointer place-items-center rounded-full transition-colors",
        compare.compared
          ? "bg-primary text-primary-foreground"
          : "bg-background text-primary",
        className,
      )}
    >
      <Scale className="size-4" />
    </button>
  );

  return (
    <article className="group flex h-full min-w-0 flex-col">
      <div
        className={cn(
          "relative overflow-hidden rounded-[3px] bg-(--sand)",
          large ? "aspect-square md:aspect-auto md:flex-1" : "aspect-4/5",
        )}
      >
        <Link
          href={href}
          onClick={viewed}
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0"
        >
          {photo ? (
            <Image
              src={photo}
              alt=""
              fill
              priority={priority}
              sizes={
                large
                  ? "(min-width: 768px) 46vw, 100vw"
                  : "(min-width: 768px) 23vw, 46vw"
              }
              className={cn(
                // Photos cut out on white sit in the tile's own colour.
                "object-cover mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.035] motion-reduce:transition-none",
                offer.soldOut && "opacity-60",
              )}
            />
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-4.5 text-[15px] text-muted-foreground">
              {(picked ?? colours[0])?.hex ? (
                <span
                  className="aspect-square w-[42%] rounded-full ring-1 ring-foreground/15 transition-colors ring-inset"
                  style={{ backgroundColor: (picked ?? colours[0]).hex! }}
                />
              ) : null}
              No photo yet
            </span>
          )}
        </Link>

        {tag ? (
          <span className="absolute top-3.5 left-0 bg-background py-1 pr-3 pl-2.5 text-sm leading-normal font-semibold">
            {tag}
          </span>
        ) : null}

        <div
          className={cn(
            "absolute top-2 right-2 flex flex-col gap-2 md:top-2.5 md:right-2.5",
            onPhoto,
          )}
        >
          {saves ? (
            <WishlistButton
              size="size-9 md:size-10"
              className="bg-background hover:bg-background"
              item={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                regularPrice: product.regular_price,
                salePrice: product.sale_price,
                onSale: product.on_sale,
                priceHtml: product.price_html,
                image: item.photo,
                rating: Number(product.average_rating ?? 0),
                reviews: product.rating_count ?? 0,
              }}
            />
          ) : null}
          {comparing("max-md:hidden md:size-10")}
        </div>

        {action ? (
          <button
            type="button"
            disabled={adding}
            aria-label={`${action}: ${product.name}`}
            onClick={() =>
              buys
                ? addAll([
                    {
                      product: bed,
                      variant: only,
                      quantity: bed.moq,
                      image: photo,
                    },
                  ])
                : setOpen(true)
            }
            className={cn(
              "absolute cursor-pointer bg-background text-[15px] font-semibold transition-[opacity,background-color,color] hover:bg-primary hover:text-primary-foreground disabled:opacity-60",
              large
                ? "bottom-3 left-3 min-h-12 rounded-xs px-6"
                : cn(
                    onPhoto,
                    "max-md:right-2 max-md:bottom-2 max-md:grid max-md:size-10 max-md:place-items-center max-md:rounded-full md:inset-x-3 md:bottom-3 md:min-h-12 md:rounded-xs md:px-2",
                  ),
            )}
          >
            <span className={large ? undefined : "max-md:hidden"}>
              {action}
            </span>
            {large ? null : <Plus aria-hidden className="size-5 md:hidden" />}
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "mt-2.5 gap-x-3.5 md:mt-3",
          large && "md:flex md:flex-wrap md:items-baseline md:justify-between",
        )}
      >
        <h2
          className={cn(
            "font-heading font-semibold tracking-[-0.01em] text-balance lining-nums",
            large
              ? "text-[32px]/[1.1] md:text-[clamp(28px,2.7vw,40px)]/[1.1]"
              : "text-[22px]/[1.1] md:text-[clamp(21px,1.7vw,26px)]/[1.1]",
          )}
        >
          <Link href={href} onClick={viewed} aria-label={product.name}>
            {name}
          </Link>
        </h2>
        <div className="mt-0.5 flex items-center justify-between gap-2 max-md:min-h-9">
          <p
            aria-live="polite"
            className={cn(
              "text-[15px] font-bold md:text-base",
              large && "text-lg md:text-[19px]",
            )}
          >
            {canSee ? (
              <>
                {before > (only?.price ?? before) ? (
                  <s className="mr-2 font-normal text-muted-foreground">
                    {shown(before)}
                  </s>
                ) : null}
                {price}
              </>
            ) : rule === "loggedInOnly" && !isLoggedIn ? (
              <Link href="/login" className="text-sm font-normal underline">
                Login to see pricing
              </Link>
            ) : (
              <span className="text-sm font-normal">
                Pricing provided via quote.
              </span>
            )}
          </p>
          {comparing("-mr-2 size-9 md:hidden")}
        </div>
      </div>

      {few.length > 1 || note ? (
        <div className="mt-0.5 -ml-1.5 flex flex-wrap items-center gap-x-1.5">
          {few.length > 1 ? (
            <ColorDots
              label={`Colours of ${product.name}`}
              dots={few.map((s) => ({
                name: s.name,
                hex: s.hex!,
                soldOut: offerOf(item, s, size).soldOut,
              }))}
              picked={picked?.name ?? null}
              onPick={(to) =>
                setPicked(
                  to === picked?.name
                    ? null
                    : (shades.find((s) => s.name === to) ?? null),
                )
              }
            />
          ) : null}
          {note ? (
            <span className="ml-1.5 text-sm text-muted-foreground">{note}</span>
          ) : null}
        </div>
      ) : null}

      {open ? (
        <QuickViewDialog
          open
          product={startingOn(product, start?.id)}
          onOpenChange={setOpen}
        />
      ) : null}
    </article>
  );
}
