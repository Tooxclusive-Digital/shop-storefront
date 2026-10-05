"use client";

import { useMoney } from "@/shared/hooks/use-money";
import { formatPriceDisplayWith } from "@/shared/utils/format-naira";
import {
  convertPriceHtml,
  formatConverted,
  formatMinor,
  presentedLinesMinor,
  presentedPriceMinor,
  type PresentedLine,
} from "../display-currency";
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

/**
 * A cart line's amount: the item's shown price times the quantity. Not the
 * line's store total converted, which wouldn't match the item's .99 price.
 */
export function useDisplayLineMoney() {
  const money = useMoney();
  const { active } = useDisplayCurrency();

  return (unitPrice: number | string, quantity: number) => {
    const unit = Number(unitPrice ?? 0);
    if (!active) return money(unit * quantity);
    return formatMinor(
      presentedLinesMinor([{ unitPrice: unit, quantity }], active),
      active.code,
    );
  };
}

/** The sum of cart lines as the shopper sees them (a cart subtotal). */
export function useDisplayLinesTotal() {
  const money = useMoney();
  const { active } = useDisplayCurrency();

  return (lines: PresentedLine[]) => {
    if (!active) {
      return money(
        lines.reduce(
          (sum, l) => sum + Number(l.unitPrice ?? 0) * l.quantity,
          0,
        ),
      );
    }
    return formatMinor(presentedLinesMinor(lines, active), active.code);
  };
}

/** The gap between two shown prices, such as a bundle's saving. */
export function useDisplayPriceDifference() {
  const money = useMoney();
  const { active } = useDisplayCurrency();

  return (higher: number, lower: number) => {
    if (!active) return money(higher - lower);
    const gap =
      presentedPriceMinor(higher, active) - presentedPriceMinor(lower, active);
    return formatMinor(Math.max(0, gap), active.code);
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
