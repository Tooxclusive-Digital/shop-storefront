/**
 * Pages that still open while the merchant has the shop offline: paying a
 * link or an invoice, following an order, and finishing a payment already
 * started. Everything else is the shop, and shows "We'll be back soon".
 */
const OPEN_WHILE_PAUSED = [
  "pay",
  "i",
  "track",
  "order",
  "review",
  "account",
  "login",
  "checkout",
  "api",
];

export const opensWhilePaused = (path: string) =>
  OPEN_WHILE_PAUSED.includes(path.split("/")[1] ?? "");

/** The page's own path, which only the proxy can see. */
export const PATH_HEADER = "x-page-path";
