import { cn } from "@/lib/utils";

/** 120 → "120+", 1200 → "1.2k+", 23000 → "23k+". */
export function formatBoughtBy(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? Math.floor(k) : Math.floor(k * 10) / 10}k+`;
  }
  return `${n}+`;
}

/**
 * "Bought by 120+ customers" (the Bought by plugin). The backend sends a
 * rounded count only once a product reaches the store's minimum, and
 * null otherwise, so there's nothing to decide here.
 *
 * Always orange, in every theme: in the text or brand colour it blended
 * into the page and did nothing (Tyler, 2026-12-12). orange-700 keeps
 * small text readable on white (about 5:1). className sets the size.
 */
export function BoughtBy({
  count,
  className = "text-[11px]",
}: {
  count?: number | null;
  className?: string;
}) {
  if (!count || count <= 0) return null;
  return (
    <span className={cn("font-medium text-orange-700", className)}>
      Bought by {formatBoughtBy(count)} customers
    </span>
  );
}
