import { NextResponse, type NextRequest } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import {
  CART_ID_COOKIE,
  CART_REFRESH_COOKIE,
  CART_TOKEN_COOKIE,
  cartCookieOptions,
} from "@/shared/cart/cart-cookies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RecoveredCart = {
  cartId: string;
  guestToken: string;
  guestRefreshToken: string;
};

/**
 * Where the abandoned-cart email's "return to your cart" link lands.
 *
 * Swaps the link's one-time token for the cart's session — the same three
 * cookies the cart routes use — and sends the shopper to their cart. The
 * backend scopes the token to this store's domain. A link that has
 * expired, already been used or belongs to an ordered cart still lands on
 * /cart rather than an error page: whatever cart this browser already has
 * is the most useful thing to show.
 *
 * A relative Location, so the redirect stays on the merchant's own domain
 * whatever host the server itself sees.
 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const toCart = () =>
    new NextResponse(null, { status: 303, headers: { Location: "/cart" } });

  if (!token) return toCart();

  try {
    const cart = await storefrontFetch<RecoveredCart>(
      `/api/storefront/carts/recover?token=${encodeURIComponent(token)}`,
      { method: "GET", cache: "no-store" },
    );
    if (!cart?.cartId || !cart.guestToken || !cart.guestRefreshToken) {
      return toCart();
    }

    const res = toCart();
    res.cookies.set(CART_ID_COOKIE, cart.cartId, cartCookieOptions);
    res.cookies.set(CART_TOKEN_COOKIE, cart.guestToken, cartCookieOptions);
    res.cookies.set(
      CART_REFRESH_COOKIE,
      cart.guestRefreshToken,
      cartCookieOptions,
    );
    return res;
  } catch {
    return toCart();
  }
}
