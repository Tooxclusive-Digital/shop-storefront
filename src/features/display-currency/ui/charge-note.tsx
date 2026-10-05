"use client";

import { useMoney } from "@/shared/hooks/use-money";
import { formatConverted } from "../display-currency";
import { useDisplayCurrency } from "../hooks/use-display-currency";

/**
 * Says what is actually charged, once the shopper is viewing another
 * currency. In the cart, prices are converted, so it gives the real
 * store-currency amount; at checkout, totals are in the store's currency,
 * so it gives the estimate in theirs. Renders nothing otherwise.
 */
export function ChargeNote({
  amount,
  at,
  className = "text-xs text-muted-foreground",
}: {
  amount: number;
  at: "cart" | "checkout";
  className?: string;
}) {
  const { active, storeCode } = useDisplayCurrency();
  const money = useMoney();

  if (!active || !Number.isFinite(amount)) return null;

  return at === "cart" ? (
    <p className={className}>You&apos;ll pay {money(amount)} at checkout.</p>
  ) : (
    <p className={className}>
      About {formatConverted(amount, active)}. You&apos;ll be charged in{" "}
      {storeCode}; your bank sets the exact amount.
    </p>
  );
}
