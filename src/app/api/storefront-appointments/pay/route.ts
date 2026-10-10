import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

// Pay to book (booking themes): holds the slot and starts a Paystack
// payment. Proxies POST /storefront-appointments/pay.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  if (!body?.serviceId || !body?.startAt) {
    return NextResponse.json(
      { message: "serviceId and startAt are required" },
      { status: 400 },
    );
  }

  return proxyStorefront(() =>
    storefrontFetch("/api/storefront-appointments/pay", {
      method: "POST",
      cache: "no-store",
      body,
    }),
  );
}
