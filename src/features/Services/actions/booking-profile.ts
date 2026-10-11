import "server-only";
import type { StorefrontBookingProfile } from "@/features/Services/types/booking-profile";
import { storefrontFetchSafe } from "@/shared/api/fetch";

/**
 * The team, opening hours and location a booking theme shows. Null when
 * the backend can't be reached, so each section simply hides.
 */
export async function getBookingProfile(): Promise<StorefrontBookingProfile | null> {
  const res = await storefrontFetchSafe<StorefrontBookingProfile>(
    "/api/storefront-booking/profile",
    { revalidate: 60, tags: ["services", "booking-profile"] },
  );

  if (!res.ok) {
    console.error("getBookingProfile failed", {
      statusCode: res.statusCode,
      error: res.error,
    });
    return null;
  }

  return res.data;
}
