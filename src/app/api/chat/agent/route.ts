import { NextResponse } from "next/server";
import { storefrontFetchSafe } from "@/shared/api/fetch";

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

/** Whether the store's assistant answers here, and how it introduces itself. */
export async function GET() {
  const res = await storefrontFetchSafe<ChatAgent>("/api/storefront/chat/agent");
  return NextResponse.json(res.ok ? res.data : { live: false }, {
    headers: { "Cache-Control": "no-store" },
  });
}
