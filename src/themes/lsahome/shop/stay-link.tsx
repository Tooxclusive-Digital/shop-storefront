"use client";

import type { ComponentProps } from "react";
import Link from "next/link";

/** A link to a category's own page that answers on this one instead. It
 *  still goes there in a new tab, and for a search engine. */
export function StayLink({
  onGo,
  ...props
}: Omit<ComponentProps<typeof Link>, "onClick" | "prefetch"> & {
  onGo: () => void;
}) {
  return (
    <Link
      {...props}
      prefetch={false}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onGo();
      }}
    />
  );
}
