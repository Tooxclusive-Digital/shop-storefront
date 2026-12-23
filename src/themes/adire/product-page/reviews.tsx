"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import { VerifiedBuyer } from "@/features/reviews/ui/verified-buyer";
import { WriteReviewDialog } from "@/features/reviews/ui/write-review-dialog";
import { container, outlineButton, sectionTitle } from "../lib/styles";
import { wordsOf } from "./folds";
import { Stars } from "./stars";

export const REVIEWS_ID = "reviews";
const FIRST = 6;

/** "Amara Okafor" is shown as "Amara O". */
export const shortName = (name: string) => {
  const [first, second] = name.trim().split(/\s+/);
  return second ? `${first} ${second[0].toUpperCase()}` : first;
};

export const when = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));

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
      className={`${container} scroll-mt-24 pt-14 lg:pt-24`}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h2 className={sectionTitle}>Reviews</h2>
          {count > 0 && average > 0 ? (
            <p className="mt-2 flex items-center gap-2.5 text-[16px] lg:text-[17px]">
              <Stars rating={average} className="size-[18px]" />
              {average.toFixed(1)} from {count}{" "}
              {count === 1 ? "review" : "reviews"}
            </p>
          ) : (
            <p className="mt-2 text-[16px] text-muted-foreground lg:text-[17px]">
              Nobody has written one yet.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setWriting(true)}
          className={outlineButton}
        >
          Write a review
        </button>
      </div>

      {shown.length ? (
        <ul className="mt-7 grid gap-x-10 border-t border-border md:grid-cols-2 lg:mt-9 lg:grid-cols-3">
          {shown.map((r) => (
            <li
              key={r.id}
              className="border-b border-border py-6 text-[16px] leading-[1.55] lg:text-[17px]"
            >
              <Stars rating={r.rating} />
              <p className="mt-2.5 text-pretty">
                {wordsOf(r.review.replace(/\*\*/g, ""))}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-2.5 text-muted-foreground">
                <span>{shortName(r.reviewer)}</span>
                <span>{when(r.date_created)}</span>
                {r.verified ? <VerifiedBuyer className="text-[15px]" /> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {reviews.length > shown.length ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={`${outlineButton} mt-8`}
        >
          Show all {reviews.length} reviews
        </button>
      ) : null}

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
