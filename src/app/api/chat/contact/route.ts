import { NextResponse } from "next/server";
import { storefrontFetch } from "@/shared/api/fetch";
import {
  chatError,
  readChatToken,
  statusOf,
} from "@/features/chat/server/chat-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A guest's name, phone or email, so the team can follow up. */
export async function PUT(req: Request) {
  const token = await readChatToken();
  if (!token) return chatError(409, "Start the chat first.");
  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
    email?: string;
  };
  try {
    await storefrontFetch("/api/storefront/chat/contact", {
      method: "PUT",
      body: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.email !== undefined ? { email: body.email } : {}),
      },
      headers: { "X-Chat-Token": token },
    });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return chatError(statusOf(e), "Couldn't save your details.");
  }
}
