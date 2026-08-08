import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

// Booking checkout is guest-friendly and cart-session-free — unlike
// /api/checkout/complete, there's no cart cookie to thread through. This
// proxies straight to POST /storefront-appointments/checkout.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  if (!body?.serviceId || !body?.startAt) {
    return NextResponse.json(
      { message: "serviceId and startAt are required" },
      { status: 400 },
    );
  }

  return proxyStorefront(() =>
    storefrontFetch("/api/storefront-appointments/checkout", {
      method: "POST",
      cache: "no-store",
      body,
    }),
  );
}
