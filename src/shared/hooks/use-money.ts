"use client";
import { useAppSelector } from "@/store/hooks";
import { formatMoney } from "@/shared/utils/format-money";

export function useMoney() {
  const currency = useAppSelector((s) => s.runtimeConfig.currency);

  // Accepts a string too: several APIs return money that way, and a
  // string silently formatted without its currency symbol is the kind of
  // bug nobody notices until a customer does.
  return (value: number | string) =>
    formatMoney(value, currency.code, currency.fractionDigits ?? 2);
}
