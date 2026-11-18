"use client";

import { useState } from "react";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { WhatsAppPopup } from "./whats-app-popup";
import { WhatsAppButton } from "./whats-app-button";
import { useChatAgent } from "@/features/chat/ui/use-chat-agent";

export function WhatsAppWidget({
  config,
  storeName,
  storeLogoUrl,
}: {
  config?: FooterConfigV1["whatsapp"];
  /** Used so the panel header reads as the store, not as generic WhatsApp. */
  storeName?: string;
  storeLogoUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const agent = useChatAgent();

  if (!config?.enabled) return null;
  // The store's assistant takes this corner when it can reply, with
  // WhatsApp inside its chat (StoreChat). Nothing shows until that's known,
  // so the two buttons never flash up together.
  if (!agent || agent.live) return null;

  const toggle = () => setOpen((v) => !v);

  return (
    <>
      {open && (
        <WhatsAppPopup
          config={config}
          onClose={() => setOpen(false)}
          storeName={storeName}
          storeLogoUrl={storeLogoUrl}
        />
      )}
      <WhatsAppButton config={config} open={open} onClick={toggle} />
    </>
  );
}
