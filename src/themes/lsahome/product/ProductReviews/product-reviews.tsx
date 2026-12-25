"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { ProductReview } from "@/features/Products/types/products";
import { Button } from "@/shared/ui/button";
import { VerifiedBuyer } from "@/features/reviews/ui/verified-buyer";
import { WriteReviewDialog } from "@/features/reviews/ui/write-review-dialog";

interface ProductReviewsProps {
  productId: string;
  slug: string;
  reviews: ProductReview[];
  rating: number;
  count: number;
  user?: { name: string; email: string } | null;
}

function StarRating({
  rating,
  size = "h-3.5 w-3.5",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${size} ${
            s <= rating
              ? "fill-primary text-primary"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

/** lsahome's own product reviews section — rating summary + review grid
 * + "Write a Review" trigger. Reuses the shared WriteReviewDialog (real
 * form/submission logic) but the surrounding markup is new. */
export function ProductReviews({
  productId,
  slug,
  reviews,
  rating,
  count,
  user,
}: ProductReviewsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <section
      className="w-full py-14 md:py-20"
      style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
    >
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
              Customer Reviews
            </p>
            <h2 className="font-heading text-2xl font-semibold text-foreground md:text-5xl">
              What People Say
            </h2>
            {count > 0 ? (
              <div className="mt-3 flex items-center gap-2">
                <StarRating rating={Math.round(rating)} />
                <span className="text-sm text-foreground">
                  {rating.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">
                  ({count} {count === 1 ? "review" : "reviews"})
                </span>
              </div>
            ) : null}
          </div>

          <Button
            type="button"
            variant="lsahome"
            onClick={() => setDialogOpen(true)}
          >
            Write a Review
          </Button>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-lg bg-background p-5 transition-all duration-300 hover:shadow-md md:p-6"
              >
                <StarRating rating={review.rating} />
                {/* Some customers leave stars and no words. */}
                {review.review?.trim() ? (
                  <p className="mt-4 text-sm leading-relaxed text-foreground md:text-base">
                    &ldquo;{review.review.trim()}&rdquo;
                  </p>
                ) : null}
                <div className="mt-5 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <span className="text-xs font-semibold text-foreground">
                      {review.reviewer.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-xs font-medium text-foreground">
                        {review.reviewer}
                      </p>
                      {review.verified ? <VerifiedBuyer /> : null}
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(review.date_created).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No reviews yet — be the first to share your thoughts.
          </p>
        )}
      </div>

      <WriteReviewDialog
        productId={productId}
        slug={slug}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={user}
      />
    </section>
  );
}
