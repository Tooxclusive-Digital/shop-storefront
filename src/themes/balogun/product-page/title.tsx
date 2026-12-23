"use client";

import type { Product } from "@/features/Products/types/products";
import { BoughtBy } from "@/features/reviews/ui/bought-by";
import { REVIEWS_ID } from "../../adire/product-page/reviews";
import { richText, wordsOf } from "../../adire/product-page/folds";
import { Stars } from "../../adire/product-page/stars";
import { boldWords, heading } from "../lib/styles";

/**
 * Longer than this and the top of the page shows only its start. With no
 * facts to show under it there is room for more.
 */
const SHORT = 240;
const ALONE = 900;

/** What the top of the page says, and what that leaves for the details. */
export function introOf(product: Product, alone: boolean) {
  const short = product.short_description?.trim();
  const intro = short || product.description || "";
  const fits = wordsOf(intro).length <= (alone ? ALONE : SHORT);
  return {
    intro,
    fits,
    /** The description, when the top doesn't already give it whole. */
    description: short || !fits ? product.description : null,
    shown: fits ? intro : undefined,
  };
}

/** The name on a phone, under the price; a laptop has it beside the photo. */
export function PhoneName({ name }: { name: string }) {
  return (
    <h1 className="mt-1.5 text-[20px] leading-[1.25] font-semibold text-balance lg:hidden">
      {name}
    </h1>
  );
}

export function LaptopName({ name }: { name: string }) {
  return (
    <h1
      className={`${heading} text-[34px] leading-none tracking-[-0.025em] break-words max-lg:hidden xl:text-[44px]`}
    >
      {name}
    </h1>
  );
}

/** How buyers rate it, leading to what they said, and how many there were. */
export function Said({
  product,
  reviews,
  className = "",
}: {
  product: Product;
  /** False where the shop shows none. */
  reviews: boolean;
  className?: string;
}) {
  const rating = Number(product.average_rating ?? 0);
  const rated = reviews && rating > 0 && product.rating_count > 0;
  if (!rated && !product.bought_by) return null;
  return (
    <div className={`flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
      {rated ? (
        <a
          href={`#${REVIEWS_ID}`}
          className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
        >
          <Stars rating={rating} />
          {product.rating_count}{" "}
          {product.rating_count === 1 ? "review" : "reviews"}
        </a>
      ) : null}
      {product.bought_by ? (
        <BoughtBy count={product.bought_by} className="text-[15px]" />
      ) : null}
    </div>
  );
}

export function Intro({
  intro,
  fits,
}: Pick<ReturnType<typeof introOf>, "intro" | "fits">) {
  if (!intro) return null;
  return (
    <div className="mt-6 max-w-[60ch] text-[16px] leading-[1.5] lg:mt-3.5 lg:text-[17px]">
      {fits ? (
        <div
          className={`${richText} ${boldWords}`}
          dangerouslySetInnerHTML={{ __html: intro }}
        />
      ) : (
        <p className="line-clamp-4">{wordsOf(intro)}</p>
      )}
    </div>
  );
}
