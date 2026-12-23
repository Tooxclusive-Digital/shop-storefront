"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { BundleSelectionsList } from "@/features/cart/ui/bundle-selections-list";
import { OneOrderLimit } from "@/features/cart/ui/one-order-limit";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { iconButton, textLink } from "../lib/styles";
import { wholeAmounts } from "../product/product-price";
import type { BagItem } from "./use-bag";

/**
 * "Linen Trousers" from "Linen Trousers - Mustard / XS": the basket names
 * a line by its options too, and those are written underneath already.
 */
const nameWithoutOptions = (name: string, options: string[]) => {
  const at = name.lastIndexOf(" - ");
  if (at < 1 || !options.length) return name;
  const tail = name.slice(at + 3).split(" / ");
  return tail.every((t) => options.includes(t.trim()))
    ? name.slice(0, at)
    : name;
};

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
  const options = Object.values(
    (item.attributes ?? {}) as Record<string, string | null>,
  ).filter((value): value is string => !!value);
  const name = nameWithoutOptions(item.name ?? item.slug, options);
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
              <BundleSelectionsList
                selections={item.bundleSelections}
                onNavigate={onLeave}
              />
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
