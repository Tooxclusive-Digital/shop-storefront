"use client";

import { useEffect, useState } from "react";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { loadChatAgent, openStoreChat } from "./chat-events";

/**
 * "Help me choose" on a product page: opens the store's chat about this
 * product. Shown only when the assistant is live here and the merchant
 * kept the button on.
 */
export function HelpMeChoose({
  productSlug,
  productName,
  className = "",
}: {
  productSlug: string;
  productName: string;
  className?: string;
}) {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadChatAgent().then((a) => {
      if (alive && a.live && a.helpMeChoose) setName(a.name);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!name) return null;
  return (
    <button
      type="button"
      onClick={() => openStoreChat({ productSlug, productName })}
      className={`inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline ${className}`}
    >
      <HiOutlineChatBubbleLeftRight className="size-4" />
      Help me choose
    </button>
  );
}
