/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

const CART_ID_COOKIE = "sf_cart_id";
const CART_TOKEN_COOKIE = "sf_cart_token";

async function readSession() {
  const jar = await cookies();
  const cartId = jar.get(CART_ID_COOKIE)?.value ?? null;
  const cartToken = jar.get(CART_TOKEN_COOKIE)?.value ?? null;
  return { cartId, cartToken };
}

// POST /api/checkout  -> creates checkout from cart (idempotent on backend)
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  const { cartId, cartToken } = await readSession();
  if (!cartId || !cartToken) {
    return NextResponse.json({ error: "No cart session" }, { status: 401 });
  }

  // Wrapped so a backend rejection keeps its status and structured body
  // (e.g. 400 STORE_NOT_ACCEPTING_ORDERS when the merchant's subscription
  // has lapsed) instead of surfacing as an unhandled 500 with no code.
  return proxyStorefront(async () =>
    storefrontFetch<any>(`/api/storefront/checkouts/from-cart/${cartId}`, {
      method: "POST",
      cartToken,
      body, // e.g. { email, channel: "online" }
      cache: "no-store",
    })
  );
}
