"use client";

import { useState } from "react";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import { VerifiedBuyer } from "@/features/reviews/ui/verified-buyer";
import { WriteReviewDialog } from "@/features/reviews/ui/write-review-dialog";
import { cn } from "@/lib/utils";
import { h2, textLink } from "../../home/bed/styles";
import { curly } from "../facts/lines";
import { HangingLabel } from "../ProductDetails/bought-label";
import { Stars } from "../ProductDetails/product-details";
import { heading } from "./parts";

/** How many are shown before the rest are asked for. */
const SHOWN = 4;

/** Its first line, large, when it's short enough to be; then the rest. */
function split(text: string) {
  const [first = "", ...rest] = curly(text)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (first.length <= 130) return { lead: first, rest };
  const m = /^(.{20,130}?[.!?])\s+(?=\S)/.exec(first);
  return m
    ? { lead: m[1], rest: [first.slice(m[0].length), ...rest] }
    : { lead: "", rest: [first, ...rest] };
}

const when = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function Reviewer({ review }: { review: ProductReview }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
      <b className="font-semibold">{review.reviewer}</b>
      {review.verified ? <VerifiedBuyer className="text-sm" /> : null}
      <span className="text-muted-foreground">{when(review.date_created)}</span>
    </p>
  );
}

/** What people who bought it say, the fullest review first and large. */
export function MattressReviews({
  product,
  reviews,
  user,
}: {
  product: Product;
  reviews: ProductReview[];
  user?: { name: string; email: string } | null;
}) {
  const [writing, setWriting] = useState(false);
  const [all, setAll] = useState(false);
  const count = product.rating_count ?? 0;
  const rating = Number(product.average_rating ?? 0);

  // One with words leads; stars alone say less than either.
  const [first, ...others] = [...reviews].sort(
    (a, b) => Number(!!b.review?.trim()) - Number(!!a.review?.trim()),
  );
  const quote = first?.review?.trim() ? split(first.review) : null;
  const shown = all ? others : others.slice(0, SHOWN - 1);
  const label = !!product.bought_by;

  return (
    <section
      className={cn(
        "relative grid gap-[clamp(26px,4vw,64px)] bg-(--sand) px-(--pad) py-[clamp(34px,3.6vw,54px)]",
        label
          ? "md:min-h-[clamp(320px,27vw,420px)] md:grid-cols-[clamp(84px,7.4vw,112px)_minmax(0,.62fr)_minmax(0,1.42fr)]"
          : "md:grid-cols-[minmax(0,.62fr)_minmax(0,1.42fr)]",
      )}
    >
      {label ? (
        <div className="max-md:hidden">
          <HangingLabel
            count={product.bought_by}
            className="absolute top-0 left-(--pad) h-[clamp(260px,22.5vw,345px)] w-[clamp(84px,7.4vw,112px)]"
          />
        </div>
      ) : null}
      <div>
        <h2 className={heading}>What people say</h2>
        {count > 0 ? (
          <>
            <p className="mt-4.5 flex items-center gap-3.5 font-semibold">
              <Stars rating={rating} className="size-5.5" />
              {rating.toFixed(1)} out of 5
            </p>
            <p className="mt-1 text-muted-foreground">
              From {count} {count === 1 ? "review" : "reviews"}
            </p>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => setWriting(true)}
          className="mt-5.5 inline-flex min-h-12.5 w-full max-w-57.5 cursor-pointer items-center justify-center rounded-xs border-[1.5px] border-foreground px-5 font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          Write a review
        </button>
      </div>

      <div>
        {first ? (
          <blockquote>
            <Stars rating={first.rating} className="size-5" />
            {quote?.lead ? (
              <p
                className={cn(
                  h2,
                  "mt-3.5 text-[23px] leading-[1.15] text-pretty md:text-[clamp(24px,2.2vw,32px)] md:leading-[1.15]",
                )}
              >
                “{quote.lead}”
              </p>
            ) : null}
            {quote?.rest.length ? (
              <div
                className={cn(
                  "mt-5.5",
                  quote.rest.length > 1 && "gap-11 xl:columns-2",
                )}
              >
                {quote.rest.map((p) => (
                  <p key={p} className="break-inside-avoid pb-3.5">
                    {p}
                  </p>
                ))}
              </div>
            ) : null}
            <footer className="mt-4">
              <Reviewer review={first} />
            </footer>
          </blockquote>
        ) : (
          <p className="text-muted-foreground">
            Nobody has reviewed it yet. Yours would be the first.
          </p>
        )}
        {shown.length ? (
          <ul className="mt-8.5">
            {shown.map((review) => (
              <li
                key={review.id}
                className="flex flex-wrap items-center gap-x-4.5 gap-y-2 border-t border-foreground/15 py-5.5"
              >
                <Stars rating={review.rating} />
                <Reviewer review={review} />
                {review.review?.trim() ? (
                  <p className="w-full whitespace-pre-line">{review.review}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {others.length > shown.length ? (
          <button
            type="button"
            onClick={() => setAll(true)}
            className={cn(textLink, "cursor-pointer")}
          >
            Read all {reviews.length} reviews
          </button>
        ) : null}
      </div>

      <WriteReviewDialog
        productId={product.id}
        slug={product.slug}
        open={writing}
        onOpenChange={setWriting}
        user={user}
      />
    </section>
  );
}
