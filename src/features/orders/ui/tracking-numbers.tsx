import type { StorefrontDelivery } from "../types/storefront-order";
import { CopyButton } from "./bank-transfer-card";

/**
 * The order's tracking number, and the courier's own number when a
 * courier has it, each with a copy button. Rows for the bottom of the
 * Delivering to card and the Track page.
 */
export function TrackingNumbers({
  delivery,
}: {
  delivery: StorefrontDelivery | null | undefined;
}) {
  const carrier = delivery?.carrier;
  const rows = [
    delivery?.trackingCode
      ? { label: "Tracking number", value: delivery.trackingCode }
      : null,
    carrier?.kind === "courier" && carrier.ref
      ? { label: `${carrier.name} number`, value: carrier.ref }
      : null,
  ].filter(Boolean) as { label: string; value: string }[];
  if (!rows.length) return null;

  return (
    <dl className="divide-y divide-border">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
        >
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{row.label}</dt>
            <dd className="truncate text-base font-semibold tracking-wide tabular-nums">
              {row.value}
            </dd>
          </div>
          <CopyButton value={row.value} label={row.label} />
        </div>
      ))}
    </dl>
  );
}
