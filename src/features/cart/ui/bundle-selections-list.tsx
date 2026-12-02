"use client";

import Image from "next/image";
import Link from "next/link";
import type { BundleSelectionSnapshot } from "@/store/cartSlice";

/**
 * What's inside a bundle cart line: each item's photo, name (linking to
 * its product), how many are included, and the options picked for it.
 */
export function BundleSelectionsList({
  selections,
  onNavigate,
}: {
  selections: BundleSelectionSnapshot[];
  /** Called when an item link is followed — the drawer closes itself. */
  onNavigate?: () => void;
}) {
  if (!selections.length) return null;

  return (
    <ul className="mt-2 flex flex-col gap-1.5 border-l pl-3 text-xs text-muted-foreground">
      {selections.map((sel) => {
        const options = Object.values(sel.attributes ?? {}).filter(Boolean);
        const name = sel.componentName ?? "Item";

        return (
          <li
            key={`${sel.componentProductId}:${(sel as { variantId?: string }).variantId ?? ""}`}
            className="flex items-center gap-2"
          >
            <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded bg-muted">
              {sel.componentImage ? (
                <Image
                  src={sel.componentImage}
                  alt={name}
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              ) : null}
            </span>
            <span className="min-w-0">
              {sel.componentSlug ? (
                <Link
                  href={`/products/${sel.componentSlug}`}
                  onClick={onNavigate}
                  className="font-medium text-foreground hover:underline"
                >
                  {name}
                </Link>
              ) : (
                <span className="font-medium text-foreground">{name}</span>
              )}
              {(sel.quantity ?? 1) > 1 && (
                <span className="text-foreground"> ×{sel.quantity}</span>
              )}
              {options.length > 0 && <span> — {options.join(" / ")}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
