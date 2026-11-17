import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import { auth } from "@/lib/auth/auth";
import {
  CHAT_TOKEN_COOKIE,
  chatCookieOptions,
  chatError,
  statusOf,
} from "@/features/chat/server/chat-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Starts a chat. A signed-in customer's chat is linked to them. The token
 * goes into the cookie, never to the page.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    pageUrl?: string;
    productSlug?: string;
  };
  try {
    const session = await auth();
    const started = await storefrontFetch<{ token: string }>(
      "/api/storefront/chat",
      {
        method: "POST",
        body: {
          pageUrl: body.pageUrl?.slice(0, 500),
          productSlug: body.productSlug?.slice(0, 200),
        },
        accessToken: session?.backendTokens?.accessToken ?? null,
      },
    );
    const res = NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
    res.cookies.set(CHAT_TOKEN_COOKIE, started.token, chatCookieOptions);
    return res;
  } catch (e) {
    return chatError(statusOf(e), "Couldn't start the chat.");
  }
}
