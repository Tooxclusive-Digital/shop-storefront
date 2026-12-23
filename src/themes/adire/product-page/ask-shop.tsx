"use client";

import { openStoreChat } from "@/features/chat/ui/chat-events";
import { useChatAgent } from "@/features/chat/ui/use-chat-agent";
import { useAppSelector } from "@/store/hooks";

/**
 * How a shopper can reach this shop from a product: the shop's assistant
 * where it is live, otherwise WhatsApp, with the question already typed.
 * Null where the shop has neither, and until that is known.
 */
export function useAskShop() {
  const agent = useChatAgent();
  const phone = useAppSelector((s) => s.runtimeConfig.features.whatsappPhone);
  if (!agent) return null;
  if (agent.live) return { via: "chat" as const };
  return phone ? { via: "whatsapp" as const, phone } : null;
}

/** A link that asks the shop one thing about a product. */
export function AskShop({
  slug,
  name,
  message,
  className,
  children,
}: {
  slug: string;
  name: string;
  /** What is typed for the shopper. None opens the assistant as it is. */
  message: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ask = useAskShop();
  if (!ask) return null;
  if (ask.via === "chat")
    return (
      <button
        type="button"
        className={`cursor-pointer text-left ${className ?? ""}`}
        onClick={() =>
          openStoreChat({ productSlug: slug, productName: name, message })
        }
      >
        {children}
      </button>
    );
  return (
    <a
      href={`https://wa.me/${ask.phone}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
