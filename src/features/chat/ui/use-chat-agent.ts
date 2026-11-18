"use client";

import { useEffect, useState } from "react";
import type { ChatAgent } from "@/app/api/chat/agent/route";
import { loadChatAgent } from "./chat-events";

/**
 * Whether the store's assistant shows on this page, once known; undefined
 * while still asking. The assistant takes the corner when it can reply,
 * and the WhatsApp button stands back (Tyler, 2026-11-18): the WhatsApp
 * button waits for this, so the two never flash up together.
 */
export function useChatAgent(): ChatAgent | undefined {
  const [agent, setAgent] = useState<ChatAgent | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    loadChatAgent().then((a) => {
      if (alive) setAgent(a);
    });
    return () => {
      alive = false;
    };
  }, []);
  return agent;
}
