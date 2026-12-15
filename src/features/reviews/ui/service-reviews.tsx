import { HiMiniStar, HiOutlineStar } from "react-icons/hi2";
import type { ProductReview } from "@/features/Products/types/products";
import { VerifiedBuyer } from "./verified-buyer";

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex text-yellow-500 ${className ?? ""}`}>
      {Array.from({ length: 5 }).map((_, i) =>
        i < Math.round(value) ? (
          <HiMiniStar key={i} aria-hidden />
        ) : (
          <HiOutlineStar key={i} aria-hidden />
        ),
      )}
    </span>
  );
}

/** "Amaka Okoye" → "Amaka O." */
function shortName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1
    ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`
    : parts[0];
}

/**
 * Reviews under a service's booking page. A service can only be reviewed
 * from the link sent after an appointment, so every one is from someone
 * who booked it; with none yet, nothing shows.
 */
export function ServiceReviews({ reviews }: { reviews: ProductReview[] }) {
  if (!reviews.length) return null;
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-2xl font-semibold text-foreground">Reviews</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Stars value={avg} className="text-lg" />
          <span>
            {avg.toFixed(1)} · {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      <ul className="mt-10 divide-y border-y">
        {reviews.map((r) => (
          <li key={r.id} className="space-y-2 py-6">
            <div className="flex items-center justify-between gap-3">
              <Stars value={r.rating} />
              <time className="text-xs text-muted-foreground">
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }).format(new Date(r.date_created))}
              </time>
            </div>
            {r.review ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                {r.review}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span>{shortName(r.reviewer)}</span>
              {r.verified ? <VerifiedBuyer /> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
