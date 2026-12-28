"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { opensWhilePaused } from "./paused";

/**
 * While the shop is offline, a link from a page that still opens (an order,
 * an invoice) into the shop is loaded afresh: the layout decides what a
 * paused shop shows, and it isn't drawn again on an in-page move.
 */
export function LeavePausedShop() {
  const pathname = usePathname();
  useEffect(() => {
    if (!opensWhilePaused(pathname)) window.location.reload();
  }, [pathname]);
  return null;
}
