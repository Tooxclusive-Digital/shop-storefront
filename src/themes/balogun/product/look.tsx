"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { isProductInStock } from "@/shared/utils/product-stock";
import { LookPhoto, type LookItem } from "../../adire/product/look-photo";
import { ProductChoices } from "../../adire/product/product-choices";
import { canBeInLook, useLook } from "../../adire/product/use-look";
import {
  bandCorners,
  container,
  photoCorners,
  sectionTitle,
  solidButton,
} from "../lib/styles";
import { Price } from "./price";

/** One product of several, with a tick to leave it out. */
function Line({
  item,
  look,
  ticked,
  onTick,
  sells,
  highlighted,
}: {
  item: LookItem;
  look: ReturnType<typeof useLook>;
  ticked: boolean;
  onTick: () => void;
  /** Bought from here, so it needs a tick and its choices. */
  sells: boolean;
  highlighted: boolean;
}) {
  const { product, note } = item;
  const inStock = isProductInStock(product);
  const canTick = sells && canBeInLook(product);
  return (
    <li
      className={`grid grid-cols-[72px_1fr] gap-x-3.5 p-2.5 transition-colors lg:grid-cols-[84px_1fr] ${photoCorners} ${
        highlighted ? "bg-secondary" : ""
      }`}
    >
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          tabIndex={-1}
          aria-hidden
          className={`relative block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
        >
          <Image
            src={product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes="84px"
            className="object-cover"
          />
        </Link>
        {canTick ? (
          <label className="absolute top-0 left-0 grid size-9 cursor-pointer place-items-center">
            <input
              type="checkbox"
              checked={ticked}
              onChange={onTick}
              aria-label={`Include ${product.name}`}
              className="size-[22px] cursor-pointer accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-foreground"
            />
          </label>
        ) : null}
      </div>
      <div className="min-w-0 self-center">
        <Price
          size="small"
          regularPrice={product.regular_price}
          salePrice={product.sale_price}
          onSale={product.on_sale}
          priceHtml={product.price_html}
        />
        <Link
          href={`/products/${product.slug}`}
          className="mt-0.5 block leading-[1.3] font-semibold underline-offset-[3px] hover:underline"
        >
          {product.name}
        </Link>
        {note ? <p className="text-muted-foreground">{note}</p> : null}
        {!inStock ? (
          <p className="text-muted-foreground">Sold out for now</p>
        ) : canTick && ticked ? (
          <div className="mt-1.5 empty:hidden">
            <ProductChoices
              boxed
              product={product}
              picks={look.picksOf(product)}
              missing={look.missing}
              onPick={(option, value) => look.pick(product, option, value)}
            />
          </div>
        ) : null}
      </div>
    </li>
  );
}

/**
 * A photo and the products in it: each has a dot on the photo and a line
 * beside it, and one button adds the ones still ticked.
 */
export function Look({
  title,
  subtitle,
  image,
  items,
  bundle,
}: {
  title?: string;
  subtitle?: string;
  image: ShopTheLookSectionV1["image"];
  items: LookItem[];
  bundle?: Product | null;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [left, setLeft] = useState<string[]>([]);
  const rows = useRef<HTMLUListElement | null>(null);
  const look = useLook();

  const buyable = items.map((i) => i.product).filter(canBeInLook);
  const chosen = buyable.filter((p) => !left.includes(p.slug));

  const addAll = async () => {
    if ((await look.addAll(chosen)) === "unpicked")
      rows.current
        ?.querySelector<HTMLSelectElement>("select[data-unset]")
        ?.focus();
  };

  return (
    <section className={container}>
      <div
        className={`grid overflow-hidden border border-border lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] ${bandCorners}`}
      >
        <LookPhoto
          image={image}
          items={items}
          onActive={setActive}
          className="h-[360px] lg:h-auto lg:min-h-[560px]"
        />
        <div className="flex flex-col p-3.5 lg:p-6">
          <div className="px-1 lg:px-2.5">
            {title ? <h2 className={sectionTitle}>{title}</h2> : null}
            {subtitle ? (
              <p className="mt-1.5 max-w-[46ch] text-[16px] text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
          <ul ref={rows} className="mt-3 lg:mt-4">
            {items.map((item) => (
              <Line
                key={item.product.slug}
                item={item}
                look={look}
                ticked={!left.includes(item.product.slug)}
                onTick={() =>
                  setLeft((now) =>
                    now.includes(item.product.slug)
                      ? now.filter((s) => s !== item.product.slug)
                      : [...now, item.product.slug],
                  )
                }
                sells={look.sells && !bundle}
                highlighted={active === item.product.slug}
              />
            ))}
          </ul>
          {look.sells && (bundle || buyable.length) ? (
            <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-1 pt-4 lg:px-2.5">
              <p className="text-muted-foreground">
                {bundle
                  ? "Together"
                  : chosen.length === 1
                    ? "One product"
                    : `${chosen.length} products`}
                <span className="block text-[26px] leading-[1.15] font-bold text-foreground tabular-nums">
                  {look.sumOf(bundle ? [bundle] : chosen)}
                </span>
              </p>
              {bundle ? (
                <Link
                  href={`/products/${bundle.slug}`}
                  className={`${solidButton} max-sm:w-full`}
                >
                  Buy the set
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={look.adding || !chosen.length}
                  onClick={addAll}
                  className={`${solidButton} max-sm:w-full`}
                >
                  {look.adding ? "Adding" : `Add ${chosen.length} to cart`}
                </button>
              )}
              <p
                aria-live="polite"
                className="w-full text-destructive empty:hidden"
              >
                {look.unfinished(chosen)
                  ? "Choose a size or colour for each one first."
                  : ""}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
