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

/** The shopper asking for help choosing, about the product in view. */
export function helpChooseText(productName: string) {
  return `Can you help me choose? I'm looking at the ${productName}.`;
}

/** The product on screen, so the chat's greeting can ask about it. */
export type PageProduct = { slug: string; name: string };

// Set by the product page (ChatPageProduct) and read by the chat, which
// lives in the layout: a store, so it doesn't matter which mounts first.
let pageProduct: PageProduct | null = null;
const pageListeners = new Set<() => void>();

export function setChatPageProduct(product: PageProduct | null) {
  pageProduct = product;
  pageListeners.forEach((listener) => listener());
}

export function subscribeChatPageProduct(listener: () => void) {
  pageListeners.add(listener);
  return () => {
    pageListeners.delete(listener);
  };
}

export function getChatPageProduct(): PageProduct | null {
  return pageProduct;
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
