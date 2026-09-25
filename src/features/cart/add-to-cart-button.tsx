/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/shared/ui/button";
import { addToCartAndSync } from "@/store/cart-sync-thunk";
import { useAppDispatch } from "@/store/hooks";
import { toast } from "sonner";

export interface AddToCartButtonProps {
  slug: string;
  variantId?: string | null;
  quantity?: number;

  // UI fields (Redux only)
  name: string;
  image?: string | null;
  unitPrice: number;
  maxQty?: number | null;
  attributes?: Record<string, string | null>;
  description?: string | null;

  className?: string;
  size?: "sm" | "lg" | "default";
  onAddedToCart?: () => void;
  disabled?: boolean;
  /** Overrides the button's own label — lsahome uses this to say "Sold
   *  out" once a shopper has picked an out-of-stock variant combination,
   *  rather than hiding the button behind a separate disabled state. */
  label?: string;
}

export function AddToCartButton({
  slug,
  variantId = null,
  quantity = 1,
  name,
  image = null,
  unitPrice,
  className = "",
  size = "lg",
  onAddedToCart,
  disabled = false,
  maxQty,
  attributes,
  description = null,
  label = "Add to cart",
}: AddToCartButtonProps) {
  const dispatch = useAppDispatch();

  const handleAddToCart = async () => {
    const action = await dispatch(
      addToCartAndSync({
        slug,
        variantId,
        quantity,
        name,
        image,
        unitPrice,
        maxQty,
        attributes,
        description,
      }),
    );

    if (addToCartAndSync.rejected.match(action)) {
      const msg =
        (action.payload as any)?.message ??
        action.error?.message ??
        "Unable to add item to cart";

      toast.error(msg);
      return;
    }

    onAddedToCart?.();
    toast.success("Added to cart");
  };

  return (
    <Button
      className={`flex-1 ${className}`}
      size={size}
      type="button"
      onClick={handleAddToCart}
      disabled={disabled}
    >
      {label}
    </Button>
  );
}
