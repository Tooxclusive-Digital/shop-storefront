/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import type { ProductReview } from "@/features/Products/types/products";
import { Button } from "@/shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { ProductReviewList } from "./product-review-list";
import { HiMiniStar, HiOutlineStar, HiOutlinePencil } from "react-icons/hi2";

interface ProductReviewsProps {
  averageRating: string; // from product.average_rating
  ratingCount: number; // from product.rating_count
  reviews: ProductReview[]; // ✅ now passed in from the page
  onWriteReview?: () => void;
}

interface ReviewSummaryHeaderProps {
  averageRating: number;
  ratingCount: number;
  distribution: Record<number, number>; // {5: X, 4: Y, ...}
  onWriteReview?: () => void;
}

function ReviewSummaryHeader({
  averageRating,
  ratingCount,
  distribution,
  onWriteReview,
}: ReviewSummaryHeaderProps) {
  const counts = Object.values(distribution);
  const maxCount = counts.length ? Math.max(...counts) : 0;

  return (
    <div className="w-full my-16 gap-8 flex flex-col md:flex-row md:justify-between md:items-start">
      {/* LEFT: Overall summary */}
      <div className="space-y-4 flex flex-col items-center">
        {/* Reviews count */}
        <h3 className="text-4xl text-black text-center font-bold">
          {ratingCount} review{ratingCount === 1 ? "" : "s"}
        </h3>

        {/* Stars */}
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            {Array.from({ length: 5 }).map((_, i) => {
              const filled = i < Math.floor(averageRating);
              const half =
                i === Math.floor(averageRating) &&
                averageRating % 1 >= 0.3 &&
                averageRating % 1 <= 0.7;

              return (
                <span key={i} className="text-yellow-500 text-3xl">
                  {filled ? (
                    <HiMiniStar />
                  ) : half ? (
                    <HiMiniStar className="opacity-50" />
                  ) : (
                    <HiOutlineStar />
                  )}
                </span>
              );
            })}
          </div>
        </div>

        {/* "4.5 of 5 stars" text */}
        <p className="text-sm text-muted-foreground">
          {averageRating.toFixed(1)} of 5 stars
        </p>
        {/* Write Review Button */}
        <div className="flex justify-end">
          <Button onClick={onWriteReview} className="w-full">
            Write a Review
          </Button>
        </div>
      </div>

      {/* RIGHT: distribution + button */}
      <div className="space-y-4 md:w-1/2">
        {/* Star Distribution */}
        <div className="space-y-2">
          {([5, 4, 3, 2, 1] as const).map((stars) => {
            const count = distribution[stars] ?? 0;
            const width =
              maxCount === 0 ? 0 : Math.round((count / maxCount) * 100);

            return (
              <div
                key={stars}
                className="flex items-center gap-3 text-sm cursor-default"
              >
                <div className="flex items-center gap-1 w-10 shrink-0">
                  <span className="font-medium">{stars}</span>
                  <span className="text-yellow-500 text-sm">
                    <HiMiniStar />
                  </span>
                </div>

                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-500"
                    style={{ width: `${width}%` }}
                  />
                </div>

                <div className="w-6 text-right text-muted-foreground">
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProductReviews({
  averageRating,
  ratingCount,
  reviews,
  onWriteReview,
}: ProductReviewsProps) {
  const [ratingFilter, setRatingFilter] = useState<
    "all" | "1" | "2" | "3" | "4" | "5"
  >("all");

  // Build star distribution from ALL reviews (not filtered)
  const distribution: Record<number, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  for (const r of reviews) {
    if (r.rating >= 1 && r.rating <= 5) {
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
    }
  }

  const avg = Number(averageRating) || 0;

  const filteredReviews = useMemo(() => {
    if (ratingFilter === "all") return reviews;
    const target = Number(ratingFilter);
    return reviews.filter((r) => r.rating === target);
  }, [reviews, ratingFilter]);

  // No reviews at all.
  //
  // Deliberately NOT the summary header: at zero it renders "0 reviews",
  // five empty stars, "0.0 of 5 stars" and an empty distribution chart,
  // which reads as a bad rating rather than as an absence of data. A new
  // store has no reviews on any product, so that would sit across the
  // whole catalogue. Just say there are none, and keep the invitation to
  // write the first one.
  if (!ratingCount && reviews.length === 0) {
    return (
      <section className="flex flex-col items-center py-16 text-center">
        {/* Outline stars, not filled: they picture what a review is
            without implying a score. The whole point of this state is
            that no rating exists yet.
            
            A real <button> rather than a div with a click handler — it
            opens the same dialog as the link below, so it needs to be
            keyboard-reachable and announced as a control. The stars stay
            aria-hidden inside it; the button's own label carries the
            meaning. */}
        <button
          type="button"
          onClick={onWriteReview}
          aria-label="Write a review"
          className="group mb-5 flex cursor-pointer items-center gap-1 rounded-md p-1 text-2xl text-muted-foreground/35 transition-colors duration-200 hover:text-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <HiOutlineStar
              key={i}
              aria-hidden
              // Staggered so the row lights up left to right on hover,
              // the way you'd fill a rating in.
              className="transition-transform duration-200 group-hover:scale-110"
              style={{ transitionDelay: `${i * 40}ms` }}
            />
          ))}
        </button>

        <h2 className="text-xl font-bold uppercase tracking-wide text-foreground">
          Customer Reviews
        </h2>

        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          There are no reviews yet. Share your thoughts and help other shoppers.
        </p>

        {/* Rules either side of the link, rather than a boxed button: an
            empty state shouldn't carry the same visual weight as the
            page's real calls to action (add to cart, checkout). */}
        <div className="mt-6 flex w-full max-w-xs items-center gap-4">
          <span aria-hidden className="h-px flex-1 bg-border" />
          <Button
            onClick={onWriteReview}
            variant="link"
            className="group h-auto gap-2 p-0 text-base font-medium no-underline hover:no-underline"
          >
            <HiOutlinePencil className="h-4 w-4" aria-hidden />
            <span className="underline underline-offset-8">Write a review</span>
          </Button>
          <span aria-hidden className="h-px flex-1 bg-border" />
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold uppercase text-foreground">
          Customer Reviews
        </h2>
      </div>

      {/* Summary header */}
      <ReviewSummaryHeader
        averageRating={avg}
        ratingCount={ratingCount}
        distribution={distribution}
        onWriteReview={onWriteReview}
      />

      {/* Filter */}
      {reviews.length > 0 && (
        <div className="mb-4 flex items-center space-x-10">
          <h4 className="text-2xl font-bold">Filter Reviews</h4>
          <Select
            value={ratingFilter}
            onValueChange={(val) =>
              setRatingFilter(val as "all" | "1" | "2" | "3" | "4" | "5")
            }
          >
            <SelectTrigger className="w-37.5">
              <SelectValue placeholder="Filter rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ratings</SelectItem>
              <SelectItem value="5">5 stars</SelectItem>
              <SelectItem value="4">4 stars</SelectItem>
              <SelectItem value="3">3 stars</SelectItem>
              <SelectItem value="2">2 stars</SelectItem>
              <SelectItem value="1">1 star</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <ProductReviewList reviews={filteredReviews as any} />
    </section>
  );
}
