import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

// Book without paying online (booking themes): by bank transfer or as a
// WhatsApp request. Proxies POST /storefront-appointments/request.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  if (!body?.serviceId || !body?.startAt) {
    return NextResponse.json(
      { message: "serviceId and startAt are required" },
      { status: 400 },
    );
  }
  if (body.method !== "bank_transfer" && body.method !== "whatsapp") {
    return NextResponse.json(
      { message: "method must be bank_transfer or whatsapp" },
      { status: 400 },
    );
  }

  return proxyStorefront(() =>
    storefrontFetch("/api/storefront-appointments/request", {
      method: "POST",
      cache: "no-store",
      body,
    }),
  );
}
