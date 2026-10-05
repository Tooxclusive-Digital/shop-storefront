import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";
import type { CheckoutQuote } from "@/features/checkout/types/checkout";

const CART_TOKEN_COOKIE = "sf_cart_token";

// The checkout converted into the shopper's currency at the rate Stripe will
// charge — what the checkout page shows when they aren't paying in naira.
export async function GET(
  req: Request,
  ctx: { params: Promise<{ checkoutId: string }> },
) {
  const { checkoutId } = await ctx.params;
  const currency = new URL(req.url).searchParams.get("currency");
  if (!currency) {
    return NextResponse.json({ error: "Missing currency" }, { status: 400 });
  }

  const jar = await cookies();
  const cartToken = jar.get(CART_TOKEN_COOKIE)?.value ?? undefined;

  return proxyStorefront(() =>
    storefrontFetch<CheckoutQuote>(
      `/api/storefront/checkouts/${checkoutId}/stripe/quote`,
      { method: "GET", cartToken, cache: "no-store", params: { currency } },
    ),
  );
}
