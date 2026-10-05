// Showing prices in a shopper's currency, which is also the currency they
// pay in: a shopper who picks GBP sees "£100.37" everywhere and is charged
// exactly that on Stripe, with SalesCenta as the seller
// (docs/sell-abroad/plan.md). Naira shoppers pay the store through Paystack.
// The store still prices, and the order still records, in its own currency.
//
// Rates come from the storefront config (store.displayCurrencies), which
// the backend refreshes daily and pads with each currency's margin. The
// checkout's exact amounts come from the backend's quote, not from here.

import { formatMoney, localeForCurrency } from "@/shared/utils/format-money";

export type DisplayCurrencyOption = {
  code: string;
  /** Units of this currency per one unit of the store's currency. */
  rate: number;
};

/** Remembers the shopper's pick (or what was detected) for a year. */
export const DISPLAY_CURRENCY_COOKIE = "display_currency";

/** Themes whose headers carry the selector. lsahome deliberately doesn't. */
export const DISPLAY_CURRENCY_THEMES = new Set(["modave", "venam", "andrea"]);

/**
 * The currency a shopper's time zone suggests, for a first visit with no
 * saved pick. Time zone rather than browser language: plenty of shoppers
 * in Lagos run en-GB or en-US browsers, but their clocks say Africa/Lagos.
 */
const TIME_ZONE_CURRENCY: Array<[RegExp, string]> = [
  [/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/, "GBP"],
  [
    /^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Regina|Halifax|Moncton|St_Johns|Whitehorse|Yellowknife|Iqaluit)$/,
    "CAD",
  ],
  [
    /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Juneau|Adak|Boise|Detroit|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/,
    "USD",
  ],
  [/^Australia\//, "AUD"],
  [
    /^(Europe\/(Dublin|Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Luxembourg|Monaco|Malta|Bratislava|Ljubljana|Tallinn|Riga|Vilnius|Zagreb|Nicosia)|Atlantic\/(Madeira|Canary))$/,
    "EUR",
  ],
  [/^Africa\/Accra$/, "GHS"],
  [/^Africa\/Nairobi$/, "KES"],
  [/^Africa\/Johannesburg$/, "ZAR"],
  [/^Africa\/Lagos$/, "NGN"],
];

export function currencyForTimeZone(
  timeZone: string | undefined,
): string | null {
  if (!timeZone) return null;
  for (const [pattern, code] of TIME_ZONE_CURRENCY) {
    if (pattern.test(timeZone)) return code;
  }
  return null;
}

/**
 * Formats a store-currency amount in the shopper's currency, rounded up to
 * the penny so it's never under the conversion. The same rule the backend
 * charges by (checkout presentment helper), so a product's price, the cart
 * and the Stripe charge all agree.
 */
export function formatConverted(
  value: number,
  option: DisplayCurrencyOption,
): string {
  const minor = value * option.rate * 100;
  if (!Number.isFinite(minor)) return "";
  // A hair of float noise above a whole penny mustn't round it up a penny.
  const rounded = minor > 0 ? Math.ceil(minor - 1e-6) / 100 : 0;
  return formatMoney(rounded, option.code, 2);
}

/**
 * Rewrites the amounts in a backend price_html string (formatted in the
 * store's currency, possibly a range or a <del>/<ins> sale pair) into the
 * shopper's currency.
 */
export function convertPriceHtml(
  html: string,
  storeCurrency: string,
  option: DisplayCurrencyOption,
): string {
  const pattern = storeAmountPattern(storeCurrency);
  if (!pattern) return html;

  return html.replace(pattern.regex, (match) => {
    const value = pattern.parse(match);
    return value == null ? match : formatConverted(value, option);
  });
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Matches an amount formatted the way formatMoney prints the store's
 * currency (symbol, group and decimal separators from its home locale),
 * e.g. "₦10,000.00", "R 10 000,00", "Ksh 1,200.00".
 */
function storeAmountPattern(currency: string) {
  let parts: Intl.NumberFormatPart[];
  try {
    parts = new Intl.NumberFormat(localeForCurrency(currency), {
      style: "currency",
      currency,
    }).formatToParts(12345.6);
  } catch {
    return null;
  }

  const symbol = parts.find((p) => p.type === "currency")?.value;
  const group = parts.find((p) => p.type === "group")?.value ?? ",";
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? ".";
  if (!symbol) return null;

  const regex = new RegExp(
    `${escapeRegExp(symbol)}[\\s\\u00a0]?\\d[\\d${escapeRegExp(group)}]*(?:${escapeRegExp(decimal)}\\d+)?`,
    "g",
  );

  const parse = (match: string): number | null => {
    const digits = match
      .slice(symbol.length)
      .trim()
      .split(group)
      .join("")
      .replace(decimal, ".");
    const value = Number(digits);
    return Number.isFinite(value) ? value : null;
  };

  return { regex, parse };
}
