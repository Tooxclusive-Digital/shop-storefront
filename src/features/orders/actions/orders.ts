"use server";

import "server-only";
import { storefrontFetch, storefrontFetchSafe } from "@/shared/api/fetch";
import { shopperIpHeader } from "@/shared/api/shopper-ip";
import type { StorefrontOrder } from "../types/storefront-order";

export async function getStorefrontOrderById(orderId: string) {
  if (!orderId) throw new Error("Missing orderId");

  // Backend: GET /storefront/orders/:orderId
  return storefrontFetch<StorefrontOrder>(`/api/storefront/orders/${orderId}`, {
    cache: "no-store",
    tags: [`order:${orderId}`],
  });
}

/** The API's message for a refused call, when it sent one. */
function messageOf(error: unknown) {
  const message = (error as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return String(message[0] ?? "") || null;
  return typeof message === "string" && message ? message : null;
}

/**
 * "I've got it" from the order page. Resolves to an error message, or
 * null when it worked.
 */
export async function confirmOrderReceived(orderId: string) {
  if (!orderId) return "Order not found.";
  const result = await storefrontFetchSafe<unknown>(
    `/api/storefront/orders/${encodeURIComponent(orderId)}/received`,
    { method: "POST", cache: "no-store", headers: await shopperIpHeader() },
  );
  if (result.ok) return null;
  if (result.statusCode === 429) {
    return "Too many tries. Wait a minute and try again.";
  }
  return messageOf(result.error) ?? "Couldn't send that. Try again.";
}
