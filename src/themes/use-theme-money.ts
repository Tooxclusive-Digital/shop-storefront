"use client";

import { useMoney } from "@/shared/hooks/use-money";
import { useThemeAmount } from "./theme-client-context";

/** `useMoney`, with amounts written the way the active theme writes them. */
export function useThemeMoney() {
  const money = useMoney();
  const amount = useThemeAmount();
  return (value: number | string) => amount(money(value));
}
