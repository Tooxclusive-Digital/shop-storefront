"use client";

import { useRef } from "react";

/**
 * For a panel opened by code instead of its own trigger: when it closes,
 * the keyboard goes back to where the shopper was. Spread on the content.
 */
export function useReturnFocus() {
  const from = useRef<Element | null>(null);
  return {
    onOpenAutoFocus: () => {
      from.current = document.activeElement;
    },
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      if (from.current instanceof HTMLElement)
        from.current.focus({ preventScroll: true });
    },
  };
}
