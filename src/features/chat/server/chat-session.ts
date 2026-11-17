import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/**
 * The website chat's token: kept in an httpOnly cookie, so page scripts
 * never see it and the chat follows the visitor from page to page. The
 * backend keeps only its hash.
 */
export const CHAT_TOKEN_COOKIE = "sf_chat_token";

export const chatCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 30 * 24 * 60 * 60,
};

export async function readChatToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(CHAT_TOKEN_COOKIE)?.value ?? null;
}

export function chatError(status: number, message: string) {
  return NextResponse.json(
    { error: { message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function statusOf(e: unknown): number {
  const err = e as { statusCode?: number; status?: number } | null;
  return err?.statusCode || err?.status || 500;
}
