"use server";

import "server-only";
import { storefrontFetch } from "@/shared/api/fetch";
import type { StorefrontOrder } from "../types/storefront-order";

export async function getStorefrontOrderById(orderId: string) {
  if (!orderId) throw new Error("Missing orderId");

  // Backend: GET /storefront/orders/:orderId
  return storefrontFetch<StorefrontOrder>(`/api/storefront/orders/${orderId}`, {
    cache: "no-store",
    tags: [`order:${orderId}`],
  });
}
