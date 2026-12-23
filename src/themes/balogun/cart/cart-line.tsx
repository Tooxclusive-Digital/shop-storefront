"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { OneOrderLimit } from "@/features/cart/ui/one-order-limit";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { lineWords } from "../../adire/bag/bag-line";
import { SetPieces } from "../../adire/bag/set-pieces";
import type { BagItem } from "../../adire/bag/use-bag";
import { wholeAmounts } from "../../adire/product/product-price";
import { iconButton, photoCorners } from "../lib/styles";
import { Quantity } from "../product/quantity";

/** One product in the cart: how many, what it comes to, and taking it out. */
export function CartLine({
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
  /** On the cart's own page: a larger photo on a laptop. */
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
      className={`grid grid-cols-[88px_1fr] gap-3.5 border-b border-border py-4 last:border-0 ${
        large ? "lg:grid-cols-[120px_1fr] lg:gap-5 lg:py-5" : ""
      }`}
    >
      <Link href={href} onClick={onLeave} tabIndex={-1} aria-hidden>
        <span
          className={`relative block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
        >
          <Image
            src={item.image || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes={large ? "120px" : "88px"}
            className="object-cover object-[50%_20%]"
          />
        </span>
      </Link>
      <div className="flex min-w-0 flex-col justify-between gap-2.5">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={onLeave}
              className="leading-[1.35] font-semibold underline-offset-4 hover:underline"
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
              <p className="font-semibold text-destructive">Sold out</p>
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
          <p className="shrink-0 text-right text-[17px] leading-[1.25] font-bold tabular-nums">
            {wholeAmounts(lineMoney(item.unitPrice ?? 0, quantity))}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <Quantity
            value={quantity}
            onChange={setQuantity}
            max={max}
            disabled={soldOut}
            name={name}
          />
          <button
            type="button"
            onClick={remove}
            aria-label={`Remove ${name}`}
            className={`${iconButton} -mr-2.5 text-muted-foreground hover:text-foreground`}
          >
            <Trash2 className="size-5" strokeWidth={1.7} aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}
