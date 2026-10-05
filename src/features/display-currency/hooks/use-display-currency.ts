"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setDisplayCurrency } from "@/store/displayCurrencySlice";
import {
  DISPLAY_CURRENCY_COOKIE,
  type DisplayCurrencyOption,
} from "../display-currency";

export function writeDisplayCurrencyCookie(code: string) {
  document.cookie = `${DISPLAY_CURRENCY_COOKIE}=${encodeURIComponent(code)}; path=/; max-age=31536000; samesite=lax`;
}

export function hasDisplayCurrencyCookie() {
  return document.cookie
    .split("; ")
    .some((c) => c.startsWith(`${DISPLAY_CURRENCY_COOKIE}=`));
}

const noopSubscribe = () => () => {};

/** False while hydrating (and on the server), true after. */
function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * The shopper's display currency. `active` is the option to convert into,
 * or null to show the store's own currency — which is also what every
 * theme without the selector, and every store without rates, gets.
 */
export function useDisplayCurrency() {
  const dispatch = useAppDispatch();
  const storeCode = useAppSelector((s) => s.runtimeConfig.currency.code);
  const { enabled, options } = useAppSelector(
    (s) => s.runtimeConfig.displayCurrency,
  );
  // Render what the server rendered until hydration is done, then the
  // live pick — see DisplayCurrencyState for why.
  const hydrated = useHydrated();
  const selected = useAppSelector((s) =>
    hydrated ? s.displayCurrency.selected : s.displayCurrency.initial,
  );

  const active: DisplayCurrencyOption | null = enabled
    ? (options.find((o) => o.code === selected) ?? null)
    : null;

  const select = useCallback(
    (code: string) => {
      writeDisplayCurrencyCookie(code);
      dispatch(setDisplayCurrency(code));
    },
    [dispatch],
  );

  return { enabled, storeCode, options, selected, active, select };
}
