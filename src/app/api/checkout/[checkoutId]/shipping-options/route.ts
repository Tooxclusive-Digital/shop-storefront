/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CART_TOKEN_COOKIE = "sf_cart_token";

// GET /api/checkout/:checkoutId/shipping-options?state=Lagos
// Proxies to backend GET /api/storefront/checkouts/:checkoutId/shipping-options.
// Scoped to the checkout because the price depends on it: weight-priced
// options are quoted from the cart's weight, options whose bands don't
// cover it are left out, and free-delivery thresholds are checked against
// the order total.
export async function GET(
  req: Request,
  ctx: { params: Promise<{ checkoutId: string }> },
) {
  const { checkoutId } = await ctx.params;

  const jar = await cookies();
  const cartToken = jar.get(CART_TOKEN_COOKIE)?.value ?? null;
  if (!cartToken) {
    return NextResponse.json({ error: "No cart session" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const qs = new URLSearchParams();
  const state = searchParams.get("state");
  const countryCode = searchParams.get("countryCode");
  if (state) qs.set("state", state);
  if (countryCode) qs.set("countryCode", countryCode);
  const query = qs.size ? `?${qs.toString()}` : "";

  return proxyStorefront(() =>
    storefrontFetch<any>(
      `/api/storefront/checkouts/${encodeURIComponent(checkoutId)}/shipping-options${query}`,
      {
        method: "GET",
        cartToken,
        cache: "no-store",
      },
    ),
  );
}
