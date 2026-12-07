"use client";

import { useAppSelector } from "@/store/hooks";
import { useChatAgent } from "@/features/chat/ui/use-chat-agent";
import { openStoreChat } from "@/features/chat/ui/chat-events";

/**
 * On a cart line at the most that's in stock: the store's online
 * locations added up (the backend's online-stock.ts; an order gathers its
 * items where it ships from). For more, the shopper asks the shop: the
 * assistant when it's live here, otherwise WhatsApp, with the ask typed.
 */
export function OneOrderLimit({
  max,
  name,
  slug,
  className = "",
  onChat,
}: {
  max: number;
  name: string;
  slug: string;
  className?: string;
  /** Runs before the chat opens: the cart drawer closes out of its way. */
  onChat?: () => void;
}) {
  const agent = useChatAgent();
  const whatsappPhone = useAppSelector(
    (s) => s.runtimeConfig.features.whatsappPhone,
  );
  const ask = `Hi, I'd like more than ${max} of the ${name}. Can you help?`;
  // Inherits the line's small type: a button doesn't by default.
  const link =
    "[font:inherit] underline underline-offset-2 hover:text-foreground";

  return (
    <p className={`text-[11px] text-muted-foreground ${className}`}>
      Only {max} available.
      {agent?.live ? (
        <>
          {" "}
          <button
            type="button"
            className={`cursor-pointer ${link}`}
            onClick={() => {
              onChat?.();
              openStoreChat({ productSlug: slug, message: ask });
            }}
          >
            Chat with us for more
          </button>
        </>
      ) : agent && whatsappPhone ? (
        <>
          {" "}
          <a
            href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(ask)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            Chat with us for more
          </a>
        </>
      ) : null}
    </p>
  );
}
