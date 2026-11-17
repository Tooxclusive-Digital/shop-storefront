import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import {
  CHAT_TOKEN_COOKIE,
  chatError,
  readChatToken,
  statusOf,
} from "@/features/chat/server/chat-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type ChatMessage = {
  id: string;
  author: "customer" | "agent" | "staff" | "system";
  body: string;
  createdAt: string;
};

export type ChatMessages = {
  messages: ChatMessage[];
  typing: boolean;
  handledBy: "agent" | "team";
};

const noStore = { "Cache-Control": "no-store" };

/** New messages since `after`, and whether a reply is on its way. */
export async function GET(req: Request) {
  const token = await readChatToken();
  if (!token) {
    return NextResponse.json(
      { messages: [], typing: false, handledBy: "agent", none: true },
      { headers: noStore },
    );
  }
  const after = new URL(req.url).searchParams.get("after");
  try {
    const data = await storefrontFetch<ChatMessages>(
      "/api/storefront/chat/messages",
      { params: { after }, headers: { "X-Chat-Token": token } },
    );
    return NextResponse.json(data, { headers: noStore });
  } catch (e) {
    // The chat is gone (or the token is stale): start afresh next time.
    if (statusOf(e) === 404) {
      const res = NextResponse.json(
        { messages: [], typing: false, handledBy: "agent", none: true },
        { headers: noStore },
      );
      res.cookies.delete(CHAT_TOKEN_COOKIE);
      return res;
    }
    return chatError(statusOf(e), "Couldn't load the chat.");
  }
}

/** The customer's message. */
export async function POST(req: Request) {
  const token = await readChatToken();
  if (!token) return chatError(409, "Start the chat first.");
  const body = (await req.json().catch(() => ({}))) as { text?: string };
  const text = String(body.text ?? "").trim().slice(0, 2000);
  if (!text) return chatError(400, "Write a message.");
  try {
    const data = await storefrontFetch<{ message: ChatMessage }>(
      "/api/storefront/chat/messages",
      { method: "POST", body: { text }, headers: { "X-Chat-Token": token } },
    );
    return NextResponse.json(data, { headers: noStore });
  } catch (e) {
    return chatError(
      statusOf(e),
      statusOf(e) === 429
        ? "You're sending messages quickly. Wait a moment and try again."
        : "Couldn't send your message.",
    );
  }
}
