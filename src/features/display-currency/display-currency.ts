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
export const DISPLAY_CURRENCY_THEMES = new Set([
  "modave",
  "venam",
  "andrea",
  "adire",
  "balogun",
]);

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
 * The least a shown price sits above its converted amount, in minor units,
 * before it rounds up to end in .99 — so every item carries enough to cover
 * Stripe's fixed fee on a small order. Must match the backend's
 * DISPLAY_MIN_MARKUP_MINOR (domains/fx/fx-rates.ts).
 */
const MIN_MARKUP_MINOR: Record<string, number> = {
  GBP: 30,
  EUR: 35,
  USD: 40,
  CAD: 55,
};

// A hair of float noise above a whole penny mustn't round it up a penny.
const EPSILON = 1e-6;

function convertUpMinor(value: number, rate: number): number {
  const minor = value * rate * 100;
  return Number.isFinite(minor) && minor > 0 ? Math.ceil(minor - EPSILON) : 0;
}

function convertDownMinor(value: number, rate: number): number {
  const minor = value * rate * 100;
  return Number.isFinite(minor) && minor > 0 ? Math.floor(minor + EPSILON) : 0;
}

/**
 * The next price ending in .99 that's at least `minMarkup` above `minor`:
 * 982 with 35 → 1099. The backend's priceEnding99, kept identical.
 */
function priceEnding99(minor: number, minMarkup = 0): number {
  if (!(minor > 0)) return 0;
  return Math.max(99, Math.ceil((minor + minMarkup - 99) / 100) * 100 + 99);
}

/**
 * An item's price in the shopper's currency, in minor units: converted,
 * at least the currency's minimum markup higher, and rounded up to end in
 * .99 (₦14,000 at €9.82 shows €10.99). The same rule the backend charges
 * by, so a product's price, the cart and the Stripe charge all agree.
 */
export function presentedPriceMinor(
  value: number,
  option: DisplayCurrencyOption,
): number {
  return priceEnding99(
    convertUpMinor(value, option.rate),
    MIN_MARKUP_MINOR[option.code] ?? 0,
  );
}

export function formatMinor(minor: number, code: string): string {
  return formatMoney(minor / 100, code, 2);
}

/** Formats an item's store-currency price in the shopper's currency. */
export function formatConverted(
  value: number,
  option: DisplayCurrencyOption,
): string {
  if (!Number.isFinite(value)) return "";
  return formatMinor(presentedPriceMinor(value, option), option.code);
}

export type PresentedLine = { unitPrice: number | string; quantity: number };

/** Lines as the shopper sees them: each item's shown price times quantity. */
export function presentedLinesMinor(
  lines: PresentedLine[],
  option: DisplayCurrencyOption,
): number {
  return lines.reduce(
    (sum, l) =>
      sum + presentedPriceMinor(Number(l.unitPrice ?? 0), option) * l.quantity,
    0,
  );
}

export type PresentedCheckout = {
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
};

/**
 * A checkout in the shopper's currency, worked out the way the backend's
 * quote is (checkout presentment helper): lines at their shown prices,
 * shipping rounded up to .99, the discount rounded down, and tax added only
 * when it sits on top of the prices. For showing until the quote arrives.
 */
export function presentCheckout(
  totals: {
    subtotal: number;
    shippingTotal: number;
    discountTotal: number;
    taxTotal: number;
    total: number;
  },
  lines: PresentedLine[],
  option: DisplayCurrencyOption,
): PresentedCheckout {
  const linesTotal = lines.reduce(
    (sum, l) => sum + Number(l.unitPrice ?? 0) * l.quantity,
    0,
  );
  const subtotalMinor =
    lines.length > 0 && Math.abs(linesTotal - totals.subtotal) < 0.005
      ? presentedLinesMinor(lines, option)
      : presentedPriceMinor(totals.subtotal, option);
  const shippingMinor = priceEnding99(
    convertUpMinor(totals.shippingTotal, option.rate),
  );
  const discountMinor = Math.min(
    convertDownMinor(totals.discountTotal, option.rate),
    subtotalMinor + shippingMinor,
  );
  const taxOnTop =
    totals.total -
    (totals.subtotal + totals.shippingTotal - totals.discountTotal);
  const taxOnTopMinor =
    taxOnTop >= 0.005 ? convertUpMinor(taxOnTop, option.rate) : 0;

  return {
    subtotalMinor,
    shippingMinor,
    discountMinor,
    taxMinor: convertUpMinor(totals.taxTotal, option.rate),
    totalMinor: subtotalMinor + shippingMinor - discountMinor + taxOnTopMinor,
  };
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
