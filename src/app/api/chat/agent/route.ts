import { NextResponse } from "next/server";
import { storefrontFetchSafe } from "@/shared/api/fetch";
import { readChatToken } from "@/features/chat/server/chat-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type ChatAgent =
  | { live: false }
  | {
      live: true;
      name: string;
      persona: "woman" | "man" | "assistant";
      avatarUrl: string | null;
      greeting: string | null;
      helpMeChoose: boolean;
      askContact: boolean;
    };

/**
 * Whether the store's assistant shows here, and how it introduces itself.
 * The backend shows it only when it can pay for replies, except to a
 * visitor already in a chat, so the visitor's chat token goes along.
 */
export async function GET() {
  const token = await readChatToken();
  const res = await storefrontFetchSafe<ChatAgent>(
    "/api/storefront/chat/agent",
    token ? { headers: { "X-Chat-Token": token } } : {},
  );
  return NextResponse.json(res.ok ? res.data : { live: false }, {
    headers: { "Cache-Control": "no-store" },
  });
}
