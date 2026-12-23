"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/features/Products/types/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { ProductChoices } from "../../adire/product/product-choices";
import { useLook } from "../../adire/product/use-look";
import type { Buying } from "../../adire/product-page/use-buying";
import { heading, photoCorners, solidButton } from "../lib/styles";
import { Price } from "../product/price";

const COUNTED = ["", "One product", "Both", "All three"];

/**
 * This product and what the shop pairs with it, each with a tick to leave
 * it out, bought with one button.
 */
export function Together({
  product,
  photo,
  buying,
  others,
  onUnpicked,
}: {
  product: Product;
  /** In the colour that is picked. */
  photo: string | null;
  buying: Buying;
  others: Product[];
  /** This product still has something to choose, at the top of the page. */
  onUnpicked: () => void;
}) {
  const [left, setLeft] = useState<string[]>([]);
  const list = useRef<HTMLUListElement>(null);
  const look = useLook({ [product.slug]: buying.picks });
  if (!look.sells || !others.length) return null;

  const all = [product, ...others];
  const chosen = all.filter((p) => !left.includes(p.slug));

  const addAll = async () => {
    if (chosen.includes(product) && buying.unset.length) {
      await buying.buy();
      onUnpicked();
      return;
    }
    if ((await look.addAll(chosen)) === "unpicked")
      list.current
        ?.querySelector<HTMLSelectElement>("select[data-unset]")
        ?.focus();
  };

  return (
    <section
      aria-labelledby="together"
      className="mt-[18px] rounded-[calc(var(--radius)*1.4)] border border-border p-[18px] lg:mt-7 lg:rounded-[calc(var(--radius)*1.6)] lg:px-6 lg:pt-[22px] lg:pb-6"
    >
      <h2 id="together" className={`${heading} text-[20px] lg:text-[24px]`}>
        Goes well together
      </h2>
      <div className="mt-3.5 grid gap-5 lg:mt-4 xl:grid-cols-[minmax(0,1fr)_188px] xl:items-center">
        <ul
          ref={list}
          className={`grid gap-3.5 lg:gap-5 ${others.length > 1 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}
        >
          {all.map((p) => {
            const own = p === product;
            const ticked = chosen.includes(p);
            const price = own ? buying.price : null;
            return (
              <li
                key={p.slug}
                className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5 lg:grid-cols-[84px_minmax(0,1fr)]"
              >
                <label className="relative block cursor-pointer">
                  <span
                    className={`relative block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
                  >
                    <Image
                      src={
                        (own ? photo : p.images?.[0]?.src) ||
                        PRODUCT_IMAGE_PLACEHOLDER
                      }
                      alt=""
                      fill
                      sizes="84px"
                      className="object-cover object-[50%_20%]"
                    />
                  </span>
                  <input
                    type="checkbox"
                    checked={ticked}
                    onChange={() =>
                      setLeft((now) =>
                        now.includes(p.slug)
                          ? now.filter((s) => s !== p.slug)
                          : [...now, p.slug],
                      )
                    }
                    aria-label={`Include ${p.name}`}
                    className="absolute top-1.5 left-1.5 size-[22px] cursor-pointer accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-foreground"
                  />
                </label>
                <div className="min-w-0">
                  {own ? (
                    <p className="leading-[1.3] font-semibold">
                      This one
                      {buying.summary ? (
                        <span className="block font-normal text-muted-foreground">
                          {buying.summary}
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <Link
                      href={`/products/${p.slug}`}
                      className="block leading-[1.3] font-semibold underline-offset-[3px] hover:underline"
                    >
                      {p.name}
                    </Link>
                  )}
                  <div className="mt-1">
                    <Price
                      size="small"
                      {...(price ?? {
                        regularPrice: p.regular_price,
                        salePrice: p.sale_price,
                        onSale: p.on_sale,
                        priceHtml: p.price_html,
                      })}
                    />
                  </div>
                  {!own && ticked ? (
                    <div className="mt-1.5 empty:hidden">
                      <ProductChoices
                        boxed
                        product={p}
                        picks={look.picksOf(p)}
                        missing={look.missing}
                        onPick={(option, value) => look.pick(p, option, value)}
                      />
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="border-border max-xl:flex max-xl:flex-wrap max-xl:items-center max-xl:justify-between max-xl:gap-3 max-xl:border-t max-xl:pt-4 xl:border-l xl:pl-5">
          <p className="text-muted-foreground">
            {chosen.length ? (COUNTED[chosen.length] ?? "Together") : "Nothing"}
            <span className="block text-[26px] leading-[1.15] font-bold text-foreground tabular-nums">
              {look.sumOf(chosen)}
            </span>
          </p>
          <button
            type="button"
            disabled={look.adding || !chosen.length}
            onClick={addAll}
            className={`${solidButton} max-sm:w-full xl:mt-3 xl:w-full xl:px-3`}
          >
            {look.adding ? "Adding" : `Add ${chosen.length} to cart`}
          </button>
        </div>
      </div>
      <p
        aria-live="polite"
        className="mt-3 font-semibold text-destructive empty:hidden"
      >
        {look.unfinished(chosen.filter((p) => p !== product))
          ? "Choose a size or colour for each one first."
          : ""}
      </p>
    </section>
  );
}
