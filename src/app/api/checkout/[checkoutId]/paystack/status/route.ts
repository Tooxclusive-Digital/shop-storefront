import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";
import type { CardPaymentStatus } from "@/features/checkout/types/checkout";

const CART_ID_COOKIE = "sf_cart_id";
const CART_TOKEN_COOKIE = "sf_cart_token";

// Asks the backend whether the card payment went through. The backend confirms with
// Paystack on the way and creates the order the first time it finds it paid.
export async function GET(
  req: Request,
  ctx: { params: Promise<{ checkoutId: string }> },
) {
  const { checkoutId } = await ctx.params;
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  const jar = await cookies();
  const cartToken = jar.get(CART_TOKEN_COOKIE)?.value ?? undefined;

  return proxyStorefront(async () => {
    const status = await storefrontFetch<CardPaymentStatus>(
      `/api/storefront/checkouts/${checkoutId}/paystack/status`,
      {
        method: "GET",
        cartToken,
        cache: "no-store",
        params: { reference },
      },
    );

    // The cart became an order; start the shopper's next visit with a fresh one.
    if (status?.state === "paid") {
      jar.delete(CART_ID_COOKIE);
      jar.delete(CART_TOKEN_COOKIE);
    }

    return status;
  });
}
