import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  if (!body?.guestEmail || !body?.code) {
    return NextResponse.json(
      { message: "guestEmail and code are required" },
      { status: 400 },
    );
  }

  return proxyStorefront(() =>
    storefrontFetch("/api/storefront-appointments/verify-email", {
      method: "POST",
      cache: "no-store",
      body,
    }),
  );
}
