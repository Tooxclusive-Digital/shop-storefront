"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";

/**
 * Where the shop delivers, or its stores: "Deliver to Lagos". The words
 * and the link are the merchant's own. Without them it leads to the shop's
 * stores, if it shows those, and otherwise there is nothing here.
 */
export const placeOf = (config: StorefrontConfigV1) => {
  const rules = config.ui?.account?.headerNav;
  const text = rules?.place?.text?.trim();
  if (text) return { text, href: rules?.place?.href?.trim() || null };
  return rules?.showOurStoresIcon
    ? { text: "Our stores", href: "/stores" }
    : null;
};

export function Place({
  config,
  className = "",
}: {
  config: StorefrontConfigV1;
  className?: string;
}) {
  const place = placeOf(config);
  if (!place) return null;
  const inside = (
    <>
      <MapPin className="size-5 shrink-0" strokeWidth={1.7} aria-hidden />
      <span className="truncate">{place.text}</span>
    </>
  );
  const look = `min-w-0 items-center gap-2 ${className}`;
  return place.href ? (
    <Link
      href={place.href}
      className={`${look} underline-offset-4 hover:underline`}
    >
      {inside}
    </Link>
  ) : (
    <p className={look}>{inside}</p>
  );
}
