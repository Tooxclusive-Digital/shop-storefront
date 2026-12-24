"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { FaHeart, FaRegHeart } from "react-icons/fa6";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleWishlistItem,
  selectIsInWishlist,
  type WishlistItem,
} from "@/store/wishlistSlice";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { cn } from "@/lib/utils";

/** A quiet action in the row under the bag button. */
export const quietAction =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold underline decoration-1 underline-offset-[5px] hover:decoration-2";

/** Whether this product is in the wishlist, once the browser can say. */
export function useSaved(id: WishlistItem["id"]) {
  // The wishlist is kept in localStorage, which the server can't see.
  const hydrated = useHydrated();
  const saved = useAppSelector((s) => selectIsInWishlist(s, id));
  return hydrated && saved;
}

/** The heart beside the bag button. */
export function SaveButton({ item }: { item: WishlistItem }) {
  const dispatch = useAppDispatch();
  const saved = useSaved(item.id);
  const Heart = saved ? FaHeart : FaRegHeart;

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      onClick={() => {
        dispatch(toggleWishlistItem(item));
        toast[saved ? "info" : "success"](
          saved ? "Removed from wishlist" : "Added to wishlist",
        );
      }}
      className="grid size-14 shrink-0 cursor-pointer place-items-center rounded-xs border-[1.5px] border-current transition-colors hover:bg-current/5"
    >
      <Heart className={cn("size-5", saved && "text-destructive")} />
    </button>
  );
}

/** Ticked like a list: comparing is something a product is in or out of. */
export function CompareCheck({
  compared,
  alike,
  onToggle,
  onApproach,
}: {
  compared: boolean;
  /** How many of its kind are being compared, this one among them. */
  alike: number;
  onToggle: () => void;
  onApproach?: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        onPointerEnter={onApproach}
        onFocus={onApproach}
        aria-pressed={compared}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2.25 font-semibold"
      >
        <span
          aria-hidden
          className={cn(
            "grid size-5.25 place-items-center rounded-[3px] border-[1.5px] border-foreground transition-colors",
            compared ? "bg-foreground text-background" : "text-transparent",
          )}
        >
          <Check className="size-3.5" strokeWidth={3.2} />
        </span>
        Compare
      </button>
      {compared && alike > 1 ? (
        <Link href="/compare" className={quietAction}>
          See them together
        </Link>
      ) : null}
    </>
  );
}
