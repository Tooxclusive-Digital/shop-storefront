import type { StorefrontOrder } from "@/features/orders/types/storefront-order";
import { trackEvent, whenTagReady } from "@/shared/analytics/track";
import { gaEvent } from "../config/ga";
import { sendTo } from "./tracking-tools";

// The steps of a sale, sent to the merchant's Google Analytics and Meta
// Pixel together so the two never drift apart. Products, quantities and
// amounts only: never a name, email, phone number or address.
//
// Products are identified by product id at every step (variants aren't told
// apart), so an ad tool can follow one from the product page to the sale.
// Amounts are in the currency's main unit (naira, not kobo), as both tools
// expect.

export type ShopItem = {
  /** Product id; a booked service's own id. */
  id?: string | null;
  name: string;
  category?: string | null;
  /** What was picked: "Plum, M". */
  variant?: string;
  price: number;
  quantity: number;
};

type Money = { currency: string; value: number };

function googleItems(items: ShopItem[]) {
  return items.map((it) => ({
    item_id: it.id ?? undefined,
    item_name: it.name,
    item_category: it.category ?? undefined,
    item_variant: it.variant || undefined,
    price: it.price,
    quantity: it.quantity,
  }));
}

function metaParams(items: ShopItem[], { currency, value }: Money) {
  const known = items.filter((it) => it.id);
  return {
    content_type: "product",
    content_ids: known.map((it) => it.id),
    contents: known.map((it) => ({
      id: it.id,
      quantity: it.quantity,
      item_price: it.price,
    })),
    currency,
    value,
  };
}

function toMeta(event: string, params: object, eventID?: string) {
  sendTo("meta_pixel", () =>
    eventID
      ? window.fbq?.("track", event, params, { eventID })
      : window.fbq?.("track", event, params),
  );
}

const worth = (items: ShopItem[]) =>
  Number(items.reduce((sum, it) => sum + it.price * it.quantity, 0).toFixed(2));

export function trackProductViewed(item: ShopItem, currency: string) {
  const money = { currency, value: worth([item]) };
  gaEvent("view_item", { ...money, items: googleItems([item]) });
  toMeta("ViewContent", metaParams([item], money));
}

export function trackAddedToCart(item: ShopItem, currency: string) {
  const money = { currency, value: worth([item]) };
  gaEvent("add_to_cart", { ...money, items: googleItems([item]) });
  toMeta("AddToCart", metaParams([item], money));
}

export function trackCheckoutStarted(
  checkoutId: string,
  items: ShopItem[],
  currency: string,
) {
  if (!items.length || !firstTimeThisVisit(`sf-checkout-started:${checkoutId}`))
    return;
  const money = { currency, value: worth(items) };
  gaEvent("begin_checkout", { ...money, items: googleItems(items) });
  toMeta("InitiateCheckout", {
    ...metaParams(items, money),
    num_items: items.reduce((n, it) => n + it.quantity, 0),
  });
}

// ---------------------------------------------------------------- purchases
//
// The order page counts the sale, but it is also opened from the email, the
// account page and by the store itself, long after and on other devices. So
// checkout leaves a note that this browser just placed the order, and only
// an order with a fresh note counts, once for each tool and once for
// SalesCenta's own website stats (the funnel and Live view).

const PLACED = "sf-order-placed:";
const SENT = "sf-purchase-sent:";
const FRESH_MS = 24 * 60 * 60 * 1000;

/** Where storage can't be used: enough to get from checkout to the order
 * page; a refresh forgets it, and so doesn't count again. */
const memory = new Map<string, string>();

function recall(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function remember(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

function firstTimeThisVisit(key: string): boolean {
  if (memory.has(key)) return false;
  memory.set(key, "1");
  try {
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, "1");
  } catch {}
  return true;
}

/** Checkout calls this as it sends the shopper to the order they placed. */
export function noteOrderPlaced(orderId: string) {
  if (orderId && !recall(PLACED + orderId))
    remember(PLACED + orderId, String(Date.now()));
}

const NOT_SALES = ["cancelled", "canceled", "refunded", "partially_refunded"];

/**
 * Whether an order counts as a sale yet. Card: once money is in. Bank
 * transfer and cash: as soon as it's placed, since the store confirms those
 * days later, when the shopper is long gone; some are never paid. WhatsApp
 * orders are still a conversation, so never.
 */
function countsAsSale(order: StorefrontOrder): boolean {
  if (NOT_SALES.includes(order.status)) return false;
  switch (order.paymentMethodType) {
    case "bank_transfer":
    case "cash":
      return true;
    case "gateway":
      return Boolean(order.paidAt) || order.alreadyPaidMinor > 0;
    default:
      return false;
  }
}

export function trackPurchase(order: StorefrontOrder) {
  const placedAt = Number(recall(PLACED + order.id) ?? 0);
  if (!placedAt || Date.now() - placedAt > FRESH_MS) return;
  if (!countsAsSale(order)) return;

  const money = { currency: order.currency, value: Number(order.total) };
  const items: ShopItem[] = order.items.map((it) => ({
    id: it.productId ?? it.serviceId,
    name: it.name,
    price: Number(it.unitPrice ?? 0),
    quantity: it.quantity,
  }));

  once("salescenta", order.id, () =>
    trackEvent("purchase", {
      orderId: order.id,
      path: window.location.pathname,
      title: document.title || "",
    }),
  );
  once("ga4", order.id, () =>
    window.gtag?.("event", "purchase", {
      ...money,
      // The same id twice is one sale to Google.
      transaction_id: order.id,
      tax: Number(order.taxTotal),
      shipping: Number(order.shippingTotal),
      items: googleItems(items),
    }),
  );
  once("meta_pixel", order.id, () =>
    window.fbq?.(
      "track",
      "Purchase",
      {
        ...metaParams(items, money),
        num_items: items.reduce((n, it) => n + it.quantity, 0),
      },
      { eventID: order.id },
    ),
  );
}

/** Marked as sent only when it really is: one held for the cookie banner
 * can still go if the shopper refreshes, then accepts. */
function once(
  tool: "ga4" | "meta_pixel" | "salescenta",
  orderId: string,
  send: () => void,
) {
  const key = `${SENT}${tool}:${orderId}`;
  const sendOnce = () => {
    if (recall(key)) return;
    remember(key, "1");
    send();
  };
  if (tool === "salescenta") whenTagReady(sendOnce);
  else sendTo(tool, sendOnce);
}
