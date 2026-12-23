import { Star } from "lucide-react";

/** A score out of five, drawn in the text colour. */
export function Stars({
  rating,
  className = "size-4",
}: {
  rating: number;
  className?: string;
}) {
  const full = Math.round(rating);
  return (
    <span
      className="inline-flex gap-0.5"
      role="img"
      aria-label={`${full} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={className}
          strokeWidth={1.4}
          fill={n <= full ? "currentColor" : "none"}
          aria-hidden
        />
      ))}
    </span>
  );
}
