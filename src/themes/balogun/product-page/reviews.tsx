"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import { VerifiedBuyer } from "@/features/reviews/ui/verified-buyer";
import { WriteReviewDialog } from "@/features/reviews/ui/write-review-dialog";
import { wordsOf } from "../../adire/product-page/folds";
import { REVIEWS_ID, shortName, when } from "../../adire/product-page/reviews";
import { Stars } from "../../adire/product-page/stars";
import { outlineButton, textLink } from "../lib/styles";
import { box, boxTitle } from "./details";

const FIRST = 3;

/** What buyers said, and the way to add to it. */
export function Reviews({
  product,
  reviews,
  user,
}: {
  product: Product;
  reviews: ProductReview[];
  user?: { name: string; email: string } | null;
}) {
  const router = useRouter();
  const [writing, setWriting] = useState(false);
  const [all, setAll] = useState(false);
  const average = Number(product.average_rating) || 0;
  const count = product.rating_count || reviews.length;
  const shown = all ? reviews : reviews.slice(0, FIRST);

  return (
    <section
      id={REVIEWS_ID}
      className={`flex scroll-mt-24 flex-col items-start justify-between gap-5 ${box}`}
    >
      <div className="w-full">
        <h2 className={boxTitle}>Reviews</h2>
        {count > 0 && average > 0 ? (
          <p className="mt-2.5 flex items-center gap-2.5">
            <Stars rating={average} className="size-[18px]" />
            {average.toFixed(1)} from {count}{" "}
            {count === 1 ? "review" : "reviews"}
          </p>
        ) : (
          <p className="mt-2.5 max-w-[52ch]">
            No reviews yet. Bought this? Tell other shoppers what it is like.
          </p>
        )}
        {shown.length ? (
          <ul className="mt-4">
            {shown.map((r) => (
              <li key={r.id} className="border-t border-border py-4 last:pb-0">
                <Stars rating={r.rating} />
                <p className="mt-2 text-pretty">
                  {wordsOf(r.review.replace(/\*\*/g, ""))}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2.5 text-[15px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {shortName(r.reviewer)}
                  </span>
                  <span>{when(r.date_created)}</span>
                  {r.verified ? (
                    <VerifiedBuyer className="text-[15px]" />
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={() => setWriting(true)}
          className={outlineButton}
        >
          Write a review
        </button>
        {reviews.length > shown.length ? (
          <button
            type="button"
            onClick={() => setAll(true)}
            className={`${textLink} min-h-11 cursor-pointer`}
          >
            Show all {reviews.length}
          </button>
        ) : null}
      </div>

      <WriteReviewDialog
        productId={product.id}
        open={writing}
        onOpenChange={setWriting}
        onSubmitted={() => router.refresh()}
        user={user}
        slug={product.slug}
      />
    </section>
  );
}
