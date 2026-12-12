"use server";

import type { ProductReview } from "@/features/Products/types/products";
import { storefrontFetchSafe } from "@/shared/api/fetch";

/** Approved reviews of a service: all from customers who booked it. */
export async function getServiceReviews(serviceId: string) {
  const res = await storefrontFetchSafe<ProductReview[]>(
    `/api/catalog/reviews/storefront/service/${serviceId}`,
    { revalidate: 60, tags: [`service:${serviceId}:reviews`] },
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}
