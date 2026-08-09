"use client";
import { useAppSelector } from "@/store/hooks";
import { formatMoney } from "@/shared/utils/format-money";

export function useMoney() {
  const currency = useAppSelector((s) => s.runtimeConfig.currency);

  return (value: number) =>
    formatMoney(value, currency.code, currency.fractionDigits ?? 2);
}
