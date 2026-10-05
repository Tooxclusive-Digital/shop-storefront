"use client";

import { useMoney } from "@/shared/hooks/use-money";
import { formatPriceDisplayWith } from "@/shared/utils/format-naira";
import { convertPriceHtml, formatConverted } from "../display-currency";
import { useDisplayCurrency } from "./use-display-currency";

// For browsing surfaces only — product cards and pages, search, the cart.
// Checkout, orders, account history and quotes keep useMoney(), because
// those show what is charged, and that is always the store's currency.

/** useMoney(), but in the shopper's currency when they've picked one. */
export function useDisplayMoney() {
  const money = useMoney();
  const { active } = useDisplayCurrency();

  return (value: number | string) => {
    if (!active) return money(value);
    const numeric = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(numeric)) return "";
    return formatConverted(numeric, active);
  };
}

/** usePriceDisplay() ("10000" or "10000 - 15000"), display-aware. */
export function useDisplayPriceDisplay() {
  const money = useDisplayMoney();
  return (value?: string | null) =>
    formatPriceDisplayWith(value ?? null, (n) => money(n));
}

/** Converts a backend price_html string's amounts, when converting. */
export function useDisplayPriceHtml() {
  const { active, storeCode } = useDisplayCurrency();

  return (html: string | null) =>
    html && active ? convertPriceHtml(html, storeCode, active) : html;
}
