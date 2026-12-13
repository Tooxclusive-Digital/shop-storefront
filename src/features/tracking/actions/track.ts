"use server";

import "server-only";
import { storefrontFetchSafe } from "@/shared/api/fetch";
import { shopperIpHeader } from "@/shared/api/shopper-ip";
import type { TrackedOrder } from "@/features/orders/types/storefront-order";

export type TrackResult =
  { ok: true; order: TrackedOrder } | { ok: false; message: string };

const NOT_FOUND = "We couldn't find that number. It's on your order email.";
const TOO_MANY = "Too many tries. Wait a minute and try again.";

function messageOf(error: unknown) {
  const message = (error as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return String(message[0] ?? "") || null;
  return typeof message === "string" && message ? message : null;
}

/** The Track page: an order of this store, found by its tracking number. */
export async function trackOrder(code: string): Promise<TrackResult> {
  const result = await storefrontFetchSafe<TrackedOrder>(
    `/api/storefront/track/${encodeURIComponent(code)}`,
    { cache: "no-store", headers: await shopperIpHeader() },
  );
  if (result.ok) return { ok: true, order: result.data };
  if (result.statusCode === 404) return { ok: false, message: NOT_FOUND };
  if (result.statusCode === 429) return { ok: false, message: TOO_MANY };
  return {
    ok: false,
    message: "We couldn't look that up just now. Try again in a moment.",
  };
}

/**
 * "I've got it" from the Track page. Resolves to an error message, or null
 * when it worked.
 */
export async function confirmReceivedByCode(code: string) {
  const result = await storefrontFetchSafe<unknown>(
    `/api/storefront/track/${encodeURIComponent(code)}/received`,
    { method: "POST", cache: "no-store", headers: await shopperIpHeader() },
  );
  if (result.ok) return null;
  if (result.statusCode === 429) return TOO_MANY;
  return messageOf(result.error) ?? "Couldn't send that. Try again.";
}
