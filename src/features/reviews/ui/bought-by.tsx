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
 */
export function BoughtBy({
  count,
  className,
}: {
  count?: number | null;
  className?: string;
}) {
  if (!count || count <= 0) return null;
  return (
    <span className={className ?? "text-[11px] text-muted-foreground"}>
      Bought by {formatBoughtBy(count)} customers
    </span>
  );
}
