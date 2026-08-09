import "server-only";
import type {
  StorefrontService,
  StorefrontServiceCategory,
  StorefrontServiceAddon,
} from "@/features/Services/types/services";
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

export async function listServiceCategories() {
  const res = await storefrontFetchSafe<StorefrontServiceCategory[]>(
    "/api/storefront-services/categories",
    { revalidate: 60, tags: ["services", "service-categories"] },
  );

  if (!res.ok) {
    console.error("listServiceCategories failed", {
      statusCode: res.statusCode,
      error: res.error,
    });
    return [];
  }

  return res.data;
}

export async function listServiceAddons() {
  const res = await storefrontFetchSafe<StorefrontServiceAddon[]>(
    "/api/storefront-services/addons",
    { revalidate: 60, tags: ["services", "service-addons"] },
  );

  if (!res.ok) {
    console.error("listServiceAddons failed", {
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
