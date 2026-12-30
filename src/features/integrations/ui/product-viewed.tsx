"use client";

import { useEffect, useRef } from "react";
import { trackProductViewed } from "../lib/shop-events";

/** Counts a product page visit. On the product route itself, so every
 * theme is counted the same way. */
export function ProductViewed({
  id,
  name,
  category,
  price,
  currency,
}: {
  id: string;
  name: string;
  category?: string | null;
  price: number;
  currency: string;
}) {
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (counted.current === id) return;
    counted.current = id;
    trackProductViewed({ id, name, category, price, quantity: 1 }, currency);
  }, [id, name, category, price, currency]);
  return null;
}
