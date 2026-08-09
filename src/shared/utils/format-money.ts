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
  value: number,
  currency: string,
  fractionDigits = 2,
): string {
  return value.toLocaleString(localeForCurrency(currency), {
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
