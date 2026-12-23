"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { isProductInStock } from "@/shared/utils/product-stock";
import { priceNow } from "../lib/price";
import { solidButton } from "../lib/styles";
import { LookPhoto, type LookItem } from "./look-photo";
import { ProductChoices } from "./product-choices";
import { ProductPrice, wholeAmounts } from "./product-price";
import { canBeInLook, useLook } from "./use-look";

const NUMBERS = [
  "",
  "",
  "both",
  "all three",
  "all four",
  "all five",
  "all six",
];

/**
 * A photo and the products in it. Each has a dot on the photo and a line
 * beside it, and one button puts them all in the bag. Sizes and colours
 * are chosen here first; none is assumed.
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
  const rows = useRef<HTMLUListElement | null>(null);
  const look = useLook();
  const { sells, missing, adding } = look;
  const total = useDisplayLinesTotal();

  const buyable = items.map((i) => i.product).filter(canBeInLook);
  const sum = look.sumOf(buyable);
  const howMany =
    buyable.length === items.length
      ? (NUMBERS[buyable.length] ?? `all ${buyable.length}`)
      : `the ${buyable.length} in stock`;

  const addAll = async () => {
    if ((await look.addAll(buyable)) === "unpicked")
      rows.current
        ?.querySelector<HTMLSelectElement>("select[data-unset]")
        ?.focus();
  };

  const unfinished = look.unfinished(buyable);

  return (
    <section className="bg-secondary text-foreground">
      <div className="mx-auto grid max-w-[1920px] lg:grid-cols-2">
        <LookPhoto
          image={image}
          items={items}
          onActive={setActive}
          className="h-[430px] lg:h-auto lg:min-h-[720px] xl:min-h-[820px]"
        />

        <div className="flex flex-col justify-center px-4 py-8 md:px-8 lg:px-12 lg:py-16 xl:px-18">
          {title ? (
            <h2 className="font-heading text-[30px] leading-[1.08] font-normal tracking-[-0.01em] text-balance lg:text-[46px]">
              {title}
            </h2>
          ) : null}
          {subtitle ? (
            <p className="mt-3 max-w-[46ch] text-[17px]">{subtitle}</p>
          ) : null}

          <ul ref={rows} className="mt-4 lg:mt-7">
            {items.map((item) => {
              const { product, note } = item;
              const out = !isProductInStock(product);
              return (
                <li
                  key={product.slug}
                  className={`grid grid-cols-[64px_1fr] items-start gap-x-4 border-b border-foreground/15 py-4 transition-colors lg:grid-cols-[84px_1fr] lg:gap-x-[18px] ${
                    active === product.slug ? "bg-background" : ""
                  }`}
                >
                  <Link
                    href={`/products/${product.slug}`}
                    tabIndex={-1}
                    aria-hidden
                    className="relative block h-20 bg-background lg:h-[104px]"
                  >
                    <Image
                      src={
                        product.images?.[0]?.src || PRODUCT_IMAGE_PLACEHOLDER
                      }
                      alt=""
                      fill
                      sizes="84px"
                      className="object-cover object-[50%_20%]"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap justify-between gap-x-4 lg:flex-nowrap">
                      <Link
                        href={`/products/${product.slug}`}
                        className="text-[17px] leading-[1.3] font-medium underline-offset-4 hover:underline lg:text-[19px]"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[17px] lg:shrink-0 lg:text-[18px]">
                        <ProductPrice
                          regularPrice={product.regular_price}
                          salePrice={product.sale_price}
                          onSale={product.on_sale}
                          priceHtml={product.price_html}
                        />
                      </p>
                    </div>
                    {note ? (
                      <p className="text-[16px] text-muted-foreground">
                        {note}
                      </p>
                    ) : null}
                    {out ? (
                      <p className="text-[16px] text-muted-foreground">
                        Sold out for now
                      </p>
                    ) : sells && !bundle && product.type !== "bundle" ? (
                      <ProductChoices
                        product={product}
                        picks={look.picksOf(product)}
                        missing={missing}
                        onPick={(option, value) =>
                          look.pick(product, option, value)
                        }
                      />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>

          {bundle && sells ? (
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href={`/products/${bundle.slug}`}
                className={`${solidButton} max-lg:w-full`}
              >
                Buy them together,{" "}
                {wholeAmounts(
                  total([{ unitPrice: priceNow(bundle), quantity: 1 }]),
                )}
              </Link>
              {buyable.length === items.length &&
              items.reduce((n, i) => n + priceNow(i.product), 0) >
                priceNow(bundle) ? (
                <p className="text-muted-foreground max-lg:w-full max-lg:text-center">
                  <s>{sum}</s> bought one by one
                </p>
              ) : null}
            </div>
          ) : sells && buyable.length ? (
            <div className="mt-6">
              <button
                type="button"
                disabled={adding}
                onClick={addAll}
                className={`${solidButton} max-lg:w-full`}
              >
                {adding
                  ? "Adding"
                  : buyable.length === 1
                    ? `Add to bag, ${sum}`
                    : `Add ${howMany}, ${sum}`}
              </button>
              <p
                aria-live="polite"
                className="mt-2 min-h-6 text-[16px] text-destructive"
              >
                {unfinished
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
