"use client";

import { useEffect } from "react";
import { setChatPageProduct, type PageProduct } from "./chat-events";

/**
 * Tells the store's chat which product is on screen, so its greeting can
 * ask about it ("Questions about the …?"). Renders nothing.
 */
export function ChatPageProduct({ slug, name }: PageProduct) {
  useEffect(() => {
    setChatPageProduct({ slug, name });
    return () => setChatPageProduct(null);
  }, [slug, name]);
  return null;
}
