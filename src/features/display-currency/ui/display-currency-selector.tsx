"use client";

import { useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { localeForCurrency } from "@/shared/utils/format-money";
import { currencyForTimeZone } from "../display-currency";
import {
  hasDisplayCurrencyCookie,
  useDisplayCurrency,
  writeDisplayCurrencyCookie,
} from "../hooks/use-display-currency";

/** The sign as the currency's home locale writes it: £, ₦, $, €, Ksh.
 *  Shown as "GBP (£)". */
function currencySign(code: string) {
  try {
    return (
      new Intl.NumberFormat(localeForCurrency(code), {
        style: "currency",
        currency: code,
      })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? code
    );
  } catch {
    return code;
  }
}

/**
 * The header's currency picker. Renders nothing unless display currencies
 * are on for this store and theme (see buildDisplayCurrency). On a first
 * visit it picks the shopper's currency from their time zone, then
 * remembers it — or remembers the store currency, so it never re-guesses.
 */
export function DisplayCurrencySelector({ className }: { className?: string }) {
  const { enabled, storeCode, options, selected, active, select } =
    useDisplayCurrency();

  useEffect(() => {
    if (!enabled || selected || hasDisplayCurrencyCookie()) return;

    const detected = currencyForTimeZone(
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    const match = options.find((o) => o.code === detected);
    if (match) select(match.code);
    else writeDisplayCurrencyCookie(storeCode);
  }, [enabled, selected, options, storeCode, select]);

  if (!enabled) return null;

  const current = active?.code ?? storeCode;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Currency: ${current}. Change currency`}
          className={cn(
            "inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-md px-0.5 text-sm font-medium text-foreground hover:bg-muted sm:px-2",
            className,
          )}
        >
          {current}
          {/* Phones show the code alone: modave's header row has no room
              for the sign and chevron beside its three icons. The menu
              still shows every sign. */}
          <span className="hidden sm:inline" aria-hidden>
            ({currencySign(current)})
          </span>
          <ChevronDown
            className="hidden size-3.5 opacity-60 sm:block"
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Show prices in
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup value={current} onValueChange={select}>
          {[storeCode, ...options.map((o) => o.code)].map((code) => (
            <DropdownMenuRadioItem key={code} value={code}>
              {code} ({currencySign(code)})
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          Other currencies are estimates. You&apos;ll pay in {storeCode}.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
