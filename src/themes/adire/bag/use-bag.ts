"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { prepareForCheckout } from "@/store/cart-commands";
import { removeItemAndSync, setQtyAndSync } from "@/store/cart-sync-thunk";
import { closeCart, selectCartItems } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

type Failed = {
  payload?: unknown;
  error?: { message?: string };
};

const reason = (action: Failed, otherwise: string) =>
  (action.payload as { message?: string } | undefined)?.message ??
  action.error?.message ??
  otherwise;

/** What is in the bag and what can be done with it, in the panel or on its page. */
export function useBag() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();
  const items = useAppSelector(selectCartItems);

  const setQuantity = async (
    item: (typeof items)[number],
    quantity: number,
  ) => {
    const action = await dispatch(
      setQtyAndSync({
        slug: item.slug,
        variantId: item.variantId ?? null,
        quantity,
      }),
    );
    if (setQtyAndSync.rejected.match(action))
      toast.error(reason(action, "Unable to change how many"));
  };

  const remove = async (item: (typeof items)[number]) => {
    const action = await dispatch(
      removeItemAndSync({ slug: item.slug, variantId: item.variantId ?? null }),
    );
    if (removeItemAndSync.rejected.match(action))
      toast.error(reason(action, "Unable to remove this"));
  };

  const checkOut = async () => {
    const action = await dispatch(prepareForCheckout());
    if (prepareForCheckout.rejected.match(action)) {
      toast.error(reason(action, "Unable to start checkout"));
      return;
    }
    const id = (action.payload as { id?: string } | undefined)?.id;
    if (!id) return;
    dispatch(closeCart());
    queryClient.removeQueries({ queryKey: ["checkout"] });
    queryClient.removeQueries({ queryKey: ["cart"] });
    router.push(`/checkout/${id}`);
  };

  return { items, setQuantity, remove, checkOut };
}

export type BagItem = ReturnType<typeof useBag>["items"][number];
