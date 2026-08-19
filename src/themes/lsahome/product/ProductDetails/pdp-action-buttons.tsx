"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Ruler, Scale } from "lucide-react";
import { FaHeart, FaRegHeart } from "react-icons/fa6";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleWishlistItem,
  selectIsInWishlist,
  type WishlistItem,
} from "@/store/wishlistSlice";
import { useHydrated } from "@/shared/hooks/use-hydrated";

/**
 * lsahome's PDP secondary actions — a circled icon plus its label, both
 * inside one control so the whole pill is the hit target. The shared
 * WishlistButton is icon-only and renders no label, which left the words
 * beside it dead to the pointer.
 *
 * Active state is carried by the icon itself — a filled heart, or a
 * check mark for compare — plus colour. No bordered container: the icon
 * swap is unambiguous on its own. The label also changes to a next step
 * ("Browse Wishlist", "Compare products") rather than repeating the
 * action already taken.
 */

const SHELL =
  "flex cursor-pointer items-center gap-3 rounded-xs py-1.5 pr-2 transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50";
const CIRCLE =
  "flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-300";
const LABEL = "text-sm font-medium transition-colors duration-300";

export function WishlistAction({ item }: { item: WishlistItem }) {
  const dispatch = useAppDispatch();
  // Wishlist state is hydrated from localStorage, so the server always
  // renders the inactive state; reading the store on the first client
  // pass would change the markup and trip a hydration mismatch.
  const hydrated = useHydrated();
  const inWishlist = useAppSelector((s) => selectIsInWishlist(s, item.id));
  const active = hydrated && inWishlist;

  const handleToggle = () => {
    dispatch(toggleWishlistItem(item));
    toast[active ? "info" : "success"](
      active ? "Removed from wishlist" : "Added to wishlist",
    );
  };

  // Once saved, the label becomes a link to the wishlist itself — the
  // toggle stays available on the icon, which is where the heart is.
  if (active) {
    return (
      <div className={SHELL}>
        <button
          type="button"
          onClick={handleToggle}
          aria-label="Remove from wishlist"
          aria-pressed
          className={`${CIRCLE} cursor-pointer border-destructive/40`}
        >
          <FaHeart className="text-destructive" />
        </button>
        <Link
          href="/wishlist"
          className={`${LABEL} text-destructive hover:underline`}
        >
          Browse Wishlist
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Save to wishlist"
      aria-pressed={false}
      className={SHELL}
    >
      <span className={`${CIRCLE} border-border`}>
        <FaRegHeart className="text-foreground" />
      </span>
      <span className={`${LABEL} text-foreground`}>Add to Wishlist</span>
    </button>
  );
}

export function CompareAction({
  compared,
  disabled,
  onToggle,
}: {
  compared: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  // No bordered container in either state, unlike the wishlist control —
  // the swap to a check mark carries the active state on its own.
  if (compared) {
    return (
      <div className={SHELL}>
        <button
          type="button"
          onClick={onToggle}
          aria-label="Remove from compare"
          aria-pressed
          className={`${CIRCLE} cursor-pointer border-foreground text-foreground`}
        >
          <Check className="h-4 w-4" />
        </button>
        <Link href="/compare" className={`${LABEL} text-foreground hover:underline`}>
          Compare products
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label="Add to compare"
      aria-pressed={false}
      className={SHELL}
    >
      <span className={`${CIRCLE} border-border text-foreground`}>
        <Scale className="h-4 w-4" />
      </span>
      <span className={`${LABEL} text-foreground`}>Compare</span>
    </button>
  );
}

/**
 * Trigger for the size guide, styled to match the wishlist and compare
 * controls beside it. A plain button rather than a link — the guide opens
 * in a modal so the shopper keeps their place; the standalone page is
 * still reachable from inside it.
 *
 * `ref` and the spread props are forwarded because Radix's DialogTrigger
 * uses `asChild` and needs to attach its handlers to this element.
 */
export const SizeGuideAction = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button">
>(function SizeGuideAction(props, ref) {
  return (
    <button ref={ref} type="button" className={SHELL} {...props}>
      <span className={`${CIRCLE} border-border text-foreground`}>
        <Ruler className="h-4 w-4" />
      </span>
      <span className={`${LABEL} text-foreground`}>Size Guide</span>
    </button>
  );
});
