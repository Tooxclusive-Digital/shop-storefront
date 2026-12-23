// Currency-aware money formatting, usable in both server and client
// contexts (unlike useMoney(), which needs Redux and only works in
// client components already wrapped in the store's runtime config).
//
// Intl.NumberFormat with no/default locale silently prints the raw ISO
// code instead of a symbol for currencies the locale doesn't recognize
// — e.g. "NGN 90.00" instead of "₦90.00" — while globally-common codes
// like GBP/USD happen to render fine either way. Pin a home locale per
// currency so the symbol always resolves correctly.
const CURRENCY_LOCALES: Record<string, string> = {
  NGN: "en-NG",
  GHS: "en-GH",
  KES: "en-KE",
  ZAR: "en-ZA",
  GBP: "en-GB",
  USD: "en-US",
  EUR: "en-IE",
  CAD: "en-CA",
  AUD: "en-AU",
};

export function localeForCurrency(currency: string): string | undefined {
  return CURRENCY_LOCALES[currency];
}

export function formatMoney(
  value: number | string,
  currency: string,
  fractionDigits = 2,
): string {
  // Coerced because several APIs return money as a string — shipping
  // option prices are stored via String(dto.price), for one. A string
  // reaching this hits String.prototype.toLocaleString, which ignores
  // every option silently: "10000" formats as "10000", with no currency
  // symbol and no separators, and nothing anywhere errors.
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return '';

  return numeric.toLocaleString(localeForCurrency(currency), {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

export function formatMoneyFromMinor(
  minor: number,
  currency: string,
  fractionDigits = 2,
): string {
  return formatMoney(minor / 100, currency, fractionDigits);
}

/** The sign as the currency's home locale writes it: £, ₦, $, €, Ksh.
 *  Shown as "GBP (£)". */
export function currencySign(code: string) {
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

/** ₦35,000 rather than ₦35,000.00, unless some amount has real kobo. */
export function wholeAmounts(text: string) {
  const decimals = text.match(/[.,]\d{2}(?!\d)/g) ?? [];
  return decimals.every((d) => d.endsWith("00"))
    ? text.replace(/[.,]00(?!\d)/g, "")
    : text;
}
