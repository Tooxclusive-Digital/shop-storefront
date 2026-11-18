import type { ChatAgent } from "@/app/api/chat/agent/route";

/** Opens the store's chat from anywhere on the page. */
export const OPEN_CHAT_EVENT = "sf-chat-open";

export type OpenChatDetail = {
  /** "Help me choose": the product in view. */
  productSlug?: string;
  productName?: string;
  /** Sent as the shopper's first message, in place of "help me choose". */
  message?: string;
};

export function openStoreChat(detail: OpenChatDetail = {}) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail }));
}

let agent: Promise<ChatAgent> | null = null;

/** Whether the assistant is live here: asked once per page load. */
export function loadChatAgent(): Promise<ChatAgent> {
  agent ??= fetch("/api/chat/agent", { cache: "no-store" })
    .then((r) =>
      r.ok ? (r.json() as Promise<ChatAgent>) : { live: false as const },
    )
    .catch(() => ({ live: false as const }));
  return agent;
}
