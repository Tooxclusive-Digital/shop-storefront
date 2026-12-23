"use client";

import { Heart } from "lucide-react";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectIsInWishlist,
  toggleWishlistItem,
  type WishlistItem,
} from "@/store/wishlistSlice";

/** Keeps a product under Saved: a heart, square beside the button or round on a photo. */
export function SaveButton({
  item,
  round,
}: {
  item: WishlistItem;
  round?: boolean;
}) {
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const shown = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );
  const saved =
    useAppSelector((s) => selectIsInWishlist(s, item.id)) && hydrated;
  if (!shown) return null;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `${item.name} is saved` : `Save ${item.name}`}
      onClick={() => dispatch(toggleWishlistItem(item))}
      className={`grid shrink-0 cursor-pointer place-items-center text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
        round
          ? "size-11 rounded-full bg-background"
          : "size-15 rounded-[var(--radius-button,var(--radius))] border border-foreground/30 hover:border-foreground"
      }`}
    >
      <Heart
        className={round ? "size-[21px]" : "size-6"}
        strokeWidth={1.5}
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}
