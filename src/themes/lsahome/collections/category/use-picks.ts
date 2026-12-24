"use client";

import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * What is picked on a page of products. It lives in the address, so going
 * back from a product finds the page as it was.
 */
export function usePicks() {
  const pathname = usePathname();
  const params = useSearchParams();

  const write = useCallback(
    (
      next: Record<string, string | null | undefined>,
      /** A step of its own, for the back button to undo. */
      step = false,
    ) => {
      const query = new URLSearchParams(params);
      for (const [key, value] of Object.entries(next)) {
        if (value) query.set(key, value);
        else query.delete(key);
      }
      const text = query.toString();
      const to = text ? `${pathname}?${text}` : pathname;
      if (step) window.history.pushState(null, "", to);
      else window.history.replaceState(null, "", to);
    },
    [params, pathname],
  );

  return { params, write };
}
