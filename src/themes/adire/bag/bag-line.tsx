"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { OneOrderLimit } from "@/features/cart/ui/one-order-limit";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { iconButton, textLink } from "../lib/styles";
import { wholeAmounts } from "../product/product-price";
import { SetPieces } from "./set-pieces";
import type { BagItem } from "./use-bag";

/**
 * A line's name, and what was picked. The basket names a line by both,
 * "Linen Trousers - Mustard / XS", and only the browser that added it also
 * holds the picks on their own; without them they are read from the name.
 */
export function lineWords(item: BagItem) {
  const full = item.name ?? item.slug;
  const picked = Object.values(
    (item.attributes ?? {}) as Record<string, string | null>,
  ).filter((value): value is string => !!value);
  const at = full.lastIndexOf(" - ");
  if (at < 1) return { name: full, options: picked };

  const tail = full
    .slice(at + 3)
    .split(" / ")
    .map((t) => t.trim());
  const isPicks = picked.length
    ? tail.every((t) => picked.includes(t))
    : !!item.variantId && !item.bundleSelections;
  return isPicks
    ? { name: full.slice(0, at), options: picked.length ? picked : tail }
    : { name: full, options: picked };
}

/** One product in the bag: how many, what it comes to, and taking it out. */
export function BagLine({
  item,
  setQuantity,
  remove,
  onLeave,
  large,
}: {
  item: BagItem;
  setQuantity: (quantity: number) => void;
  remove: () => void;
  /** Before a link in it opens. */
  onLeave?: () => void;
  /** On the bag's own page: a larger photo on a laptop. */
  large?: boolean;
}) {
  const lineMoney = useDisplayLineMoney();
  const quantity = Math.max(1, Number(item.quantity ?? 1));
  const max = typeof item.maxQty === "number" ? item.maxQty : null;
  const soldOut = max !== null && max <= 0;
  const { name, options } = lineWords(item);
  const href = `/products/${item.slug}`;

  return (
    <li
      className={`grid grid-cols-[92px_1fr] gap-3.5 border-b border-border py-4 ${
        large ? "lg:grid-cols-[132px_1fr] lg:gap-6 lg:py-6" : ""
      }`}
    >
      <Link href={href} onClick={onLeave} tabIndex={-1} aria-hidden>
        <span
          className={`relative block h-[116px] bg-secondary ${large ? "lg:h-[166px]" : ""}`}
        >
          <Image
            src={item.image || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes={large ? "132px" : "92px"}
            className="object-cover object-[50%_20%]"
          />
        </span>
      </Link>
      <div className="flex min-w-0 flex-col justify-between gap-2">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={onLeave}
              className="leading-[1.3] font-medium underline-offset-4 hover:underline"
            >
              {name}
            </Link>
            {options.length ? (
              <p className="text-muted-foreground">{options.join(", ")}</p>
            ) : null}
            {item.bundleSelections ? (
              <SetPieces pieces={item.bundleSelections} onLeave={onLeave} />
            ) : null}
            {soldOut ? (
              <p className="text-destructive">Sold out</p>
            ) : max !== null && !item.bundleSelections && quantity >= max ? (
              <OneOrderLimit
                max={max}
                name={item.name}
                slug={item.slug}
                className="mt-1"
                onChat={onLeave}
              />
            ) : null}
          </div>
          <p className="shrink-0 text-right leading-[1.3]">
            {wholeAmounts(lineMoney(item.unitPrice ?? 0, quantity))}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center rounded-[var(--radius)] border border-foreground/30">
            <button
              type="button"
              className={iconButton}
              aria-label={`One fewer ${name}`}
              disabled={quantity <= 1 || soldOut}
              onClick={() => setQuantity(quantity - 1)}
            >
              <Minus className="size-[18px]" strokeWidth={1.5} />
            </button>
            <span
              className="min-w-5 text-center font-medium tabular-nums"
              aria-label={`${quantity} in your bag`}
            >
              {quantity}
            </span>
            <button
              type="button"
              className={iconButton}
              aria-label={`One more ${name}`}
              disabled={soldOut || max === null || quantity >= max}
              onClick={() => setQuantity(quantity + 1)}
            >
              <Plus className="size-[18px]" strokeWidth={1.5} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => remove()}
            aria-label={`Remove ${name}`}
            className={`${textLink} h-11 cursor-pointer text-[16px]`}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
