import "server-only";
import type { StorefrontService } from "@/features/Services/types/services";
import { storefrontFetchSafe } from "@/shared/api/fetch";

export async function listServices() {
  const res = await storefrontFetchSafe<StorefrontService[]>(
    "/api/storefront-services",
    { revalidate: 60, tags: ["services"] },
  );

  if (!res.ok) {
    console.error("listServices failed", {
      statusCode: res.statusCode,
      error: res.error,
    });
    return [];
  }

  return res.data;
}

export async function getServiceBySlug(slug: string) {
  const res = await storefrontFetchSafe<StorefrontService>(
    `/api/storefront-services/${slug}`,
    { revalidate: 60, tags: [`service:${slug}`] },
  );

  if (!res.ok) return null;

  return res.data;
}

export type AvailableSlot = {
  resourceId: string;
  startAt: string;
  endAt: string;
};

// No revalidate/tags — availability is time-sensitive (changes as slots get
// booked), so this must always hit the backend fresh rather than serve a
// cached response.
export async function getServiceAvailability(slug: string, date: string) {
  const res = await storefrontFetchSafe<AvailableSlot[]>(
    `/api/storefront-services/${slug}/availability`,
    { params: { date }, cache: "no-store" },
  );

  if (!res.ok) {
    console.error("getServiceAvailability failed", {
      statusCode: res.statusCode,
      error: res.error,
    });
    return [];
  }

  return res.data;
}
