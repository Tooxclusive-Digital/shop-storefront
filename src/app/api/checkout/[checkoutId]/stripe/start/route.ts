/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

const CART_TOKEN_COOKIE = "sf_cart_token";

// Starts (or reopens) a Stripe payment to SalesCenta in the shopper's
// currency and returns the Stripe Checkout page to send them to. Nothing is
// ordered yet: Stripe sends them back to the checkout with ?reference=, and
// /paystack/status (which asks whichever provider the payment used)
// creates the order once it's paid.
export async function POST(
  req: Request,
  ctx: { params: Promise<{ checkoutId: string }> },
) {
  const { checkoutId } = await ctx.params;

  const jar = await cookies();
  const cartToken = jar.get(CART_TOKEN_COOKIE)?.value ?? null;
  if (!cartToken) {
    return NextResponse.json({ error: "No cart session" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const origin = req.headers.get("origin") ?? new URL(req.url).origin;

  return proxyStorefront(async () => {
    // An expired checkout is renewed first, the same way completing one is.
    const refreshResult = await storefrontFetch<any>(
      `/api/storefront/checkouts/${checkoutId}/refresh`,
      { method: "POST", cartToken, cache: "no-store" },
    );
    const effectiveCheckoutId = refreshResult?.checkoutId ?? checkoutId;

    const started = await storefrontFetch<{ reference: string; url: string }>(
      `/api/storefront/checkouts/${effectiveCheckoutId}/stripe/start`,
      {
        method: "POST",
        cartToken,
        cache: "no-store",
        body: {
          email: body?.email || undefined,
          currency: body?.currency,
          // Built here, not taken from the browser: Stripe returns the
          // shopper to this store's own checkout page.
          returnUrl: `${origin}/checkout/${effectiveCheckoutId}`,
        },
      },
    );

    return { checkoutId: effectiveCheckoutId, ...started };
  });
}
