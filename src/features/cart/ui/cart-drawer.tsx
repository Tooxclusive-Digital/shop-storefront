/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, type ComponentType } from "react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { Button } from "@/shared/ui/button";
import { BsCart3 } from "react-icons/bs";
import { Minus, Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  closeCart,
  openCart,
  selectCartCount,
  selectCartIsOpen,
  selectCartItems,
} from "@/store/cartSlice";
import { removeItemAndSync, setQtyAndSync } from "@/store/cart-sync-thunk";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { prepareForCheckout } from "@/store/cart-commands";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { useMoney } from "@/shared/hooks/use-money";

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

interface CartDrawerProps {
  /** The cart glyph, for the trigger and the empty state alike — a theme
   *  passes its own so the cart matches the icons beside it. */
  icon?: ComponentType<{ className?: string }>;
  /** Sizes the glyph inside the trigger. */
  iconClassName?: string;
  triggerClassName?: string;
  /** Positions the count badge — a smaller glyph wants it closer in. */
  badgeClassName?: string;
}

export function CartDrawer({
  icon: CartIcon = BsCart3,
  iconClassName,
  triggerClassName,
  badgeClassName,
}: CartDrawerProps = {}) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const isOpen = useAppSelector(selectCartIsOpen);
  const items = useAppSelector(selectCartItems);
  const cartCount = useAppSelector(selectCartCount);
  const queryClient = useQueryClient();

  const subtotal = useMemo(() => {
    return items.reduce(
      (sum: number, it: any) =>
        sum + Number(it.unitPrice ?? 0) * Number(it.quantity ?? 0),
      0,
    );
  }, [items]);

  const money = useMoney();

  const checkoutId = useMemo(() => {
    const m = pathname?.match(/^\/checkout\/([^/]+)$/);
    return m?.[1] ?? null;
  }, [pathname]);

  // ✅ You're already looking at the full cart on this page — popping the
  // slider on top of it is redundant. Checkout has its own order summary,
  // so the slider shouldn't cover it either (e.g. when adding an upsell item).
  const isOnCartPage = pathname === "/cart";
  const isOnCheckoutPage = Boolean(pathname?.startsWith("/checkout"));
  const suppressDrawer = isOnCartPage || isOnCheckoutPage;

  function useSyncCheckout() {
    const qc = useQueryClient();

    return useMutation({
      mutationFn: async (checkoutId: string) => {
        const { data } = await axios.post(`/api/checkout/${checkoutId}/sync`);
        return data;
      },
      onSuccess: (updatedCheckout, checkoutId) => {
        qc.setQueryData(["checkout", checkoutId], updatedCheckout);
      },
    });
  }

  const syncCheckoutMutation = useSyncCheckout();

  const refreshCheckoutIfOnCheckout = async () => {
    if (!checkoutId) return;
    await syncCheckoutMutation.mutateAsync(checkoutId);
  };

  return (
    <Sheet
      open={isOpen && !suppressDrawer}
      onOpenChange={(open) => dispatch(open ? openCart() : closeCart())}
    >
      <Button
        type="button"
        variant={"ghost"}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted",
          triggerClassName,
        )}
        aria-label="Cart"
        onClick={() => {
          if (suppressDrawer) return;
          dispatch(openCart());
          dispatch(refreshCartAndHydrate());
        }}
      >
        <CartIcon className={cn("size-6", iconClassName)} />
        {cartCount > 0 && (
          <span
            className={cn(
              "absolute -right-1 -top-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground",
              badgeClassName,
            )}
          >
            {cartCount}
          </span>
        )}
      </Button>

      <SheetContent
        className="
          flex h-full max-h-screen flex-col w-full
          sm:max-w-lg md:max-w-lg lg:max-w-lg
          p-0
        "
      >
        <SheetHeader className="px-6 pt-6">
          <SheetTitle className="text-2xl">Your cart</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 pb-4 pt-4">
          {items.length === 0 ? (
            <div className="mt-20 flex flex-col items-center justify-center text-center">
              <span className="flex size-16 items-center justify-center rounded-full border border-border text-muted-foreground">
                {/* Same icon as the cart trigger, so the empty state
                    reads as the same object rather than a new one. */}
                <CartIcon className="size-7" aria-hidden />
              </span>

              <h3 className="mt-6 font-heading text-2xl font-semibold text-foreground">
                Your cart is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                Once you add something, it will show up here.
              </p>

              {/* w-full inside the sheet's padding rather than w-96: at
                  384px those buttons were wider than the sheet itself. */}
              <div className="mt-8 flex w-full flex-col gap-3">
                <Link href="/shop" onClick={() => dispatch(closeCart())}>
                  <Button className="w-full">Start shopping</Button>
                </Link>
                {/* Was a bare Button with no handler, so it did nothing. */}
                <Link href="/" onClick={() => dispatch(closeCart())}>
                  <Button
                    variant="outline"
                    className="w-full border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    Go to homepage
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <ul className="space-y-4">
                {items.map((item: any) => {
                  const lineTotal =
                    Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0);

                  // ✅ NO FALLBACKS: stock must exist to allow changing qty
                  const rawMax =
                    typeof item.maxQty === "number"
                      ? Number(item.maxQty)
                      : null;

                  const isUnknownStock = rawMax == null;
                  const isOutOfStock = rawMax != null && rawMax <= 0;

                  // clamp displayed qty when stock is known
                  const currentQty = Number(item.quantity ?? 1);
                  const safeQty =
                    rawMax == null
                      ? currentQty
                      : clamp(currentQty, 1, Math.max(1, rawMax));

                  const commitQty = async (next: number) => {
                    const picked = Math.min(
                      rawMax ?? Infinity,
                      Math.max(1, next),
                    );
                    if (picked === item.quantity) return;

                    const action = await dispatch(
                      setQtyAndSync({
                        slug: item.slug,
                        variantId: item.variantId ?? null,
                        quantity: picked,
                      }),
                    );

                    if (setQtyAndSync.rejected.match(action)) {
                      const msg =
                        (action.payload as any)?.message ??
                        (action.error as any)?.message ??
                        "Unable to update quantity";
                      toast.error(msg);
                      return;
                    }

                    await refreshCheckoutIfOnCheckout();
                  };

                  const removeItem = async () => {
                    const action = await dispatch(
                      removeItemAndSync({
                        slug: item.slug,
                        variantId: item.variantId ?? null,
                      }),
                    );

                    if (removeItemAndSync.rejected.match(action)) {
                      const msg =
                        (action.payload as any)?.message ??
                        (action.error as any)?.message ??
                        "Unable to remove item";
                      toast.error(msg);
                      return;
                    }

                    await refreshCheckoutIfOnCheckout();
                  };

                  return (
                    <li
                      key={`${item.slug}__${item.variantId ?? ""}`}
                      className="border-b pb-4"
                    >
                      {/* Remove sits with the product as an ✕ rather than
                          a text link on its own row — it acts on this line
                          item, so it belongs beside it. */}
                      <section className="relative flex gap-4">
                        <button
                          type="button"
                          onClick={removeItem}
                          aria-label={`Remove ${item.name ?? item.slug}`}
                          className="absolute right-0 top-0 flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>

                        <div className="relative h-24 w-24 shrink-0 overflow-hidden bg-muted">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => dispatch(closeCart())}
                          >
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name ?? item.slug}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                                No image
                              </div>
                            )}
                          </Link>
                        </div>

                        <div className="flex flex-1 flex-col justify-between text-sm">
                          <div>
                            {/* pr-8 here rather than on the column: the
                                qty row below must reach the same right
                                edge as the X, and only the title needs to
                                clear it. */}
                            <Link
                              href={`/products/${item.slug}`}
                              className="block pr-8 font-medium hover:underline"
                              onClick={() => dispatch(closeCart())}
                            >
                              {item.name ?? item.slug}
                            </Link>

                            {item.description && (
                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                {item.description}
                              </p>
                            )}

                            {item.attributes && (
                              <div className="mt-1 flex flex-col gap-0.5 text-xs text-muted-foreground">
                                {Object.entries(
                                  item.attributes as Record<
                                    string,
                                    string | null
                                  >,
                                )
                                  .filter(([, v]) => v)
                                  .map(([k, v]) => (
                                    <span key={k}>
                                      <span className="capitalize">{k}:</span>{" "}
                                      {v}
                                    </span>
                                  ))}
                              </div>
                            )}

                            {item.bundleSelections &&
                              item.bundleSelections.length > 0 && (
                                <ul className="mt-2 flex flex-col gap-1 border-l pl-3 text-xs text-muted-foreground">
                                  {item.bundleSelections.map((sel: any) => (
                                    <li key={sel.componentProductId}>
                                      <span className="font-medium text-foreground">
                                        {sel.componentName ?? "Item"}
                                      </span>
                                      {sel.attributes &&
                                        Object.values(sel.attributes).some(
                                          Boolean,
                                        ) && (
                                          <span>
                                            {" — "}
                                            {Object.values(sel.attributes)
                                              .filter(Boolean)
                                              .join(" / ")}
                                          </span>
                                        )}
                                    </li>
                                  ))}
                                </ul>
                              )}

                            <div className="mt-2 text-sm font-semibold">
                              <span>{money(lineTotal)}</span>
                            </div>

                            {isOutOfStock ? (
                              <p className="mt-1 text-xs text-destructive">
                                Out of stock
                              </p>
                            ) : !isUnknownStock && rawMax! <= 10 ? (
                              <p className="mt-1 text-[11px] text-muted-foreground">
                                Only {rawMax} left
                              </p>
                            ) : isUnknownStock ? (
                              <p className="mt-1 text-[11px] text-muted-foreground">
                                Stock unavailable for this item (refresh cart).
                              </p>
                            ) : null}
                          </div>

                      <div className="mt-3 flex items-center justify-end gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Qty:
                          </span>

                          {isUnknownStock ? (
                            <div className="h-8 rounded-md border bg-background px-2 flex items-center text-xs font-medium">
                              {safeQty}
                            </div>
                          ) : (
                            // Same -/+ stepper as the PDP, rather than a
                            // number input committing on blur — which
                            // meant a shopper could change the figure and
                            // navigate away without it ever saving.
                            <div className="flex items-center">
                              <button
                                type="button"
                                disabled={isOutOfStock || safeQty <= 1}
                                onClick={() => commitQty(safeQty - 1)}
                                aria-label="Decrease quantity"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="flex h-8 w-10 items-center justify-center border-y border-border bg-background text-xs font-medium text-foreground">
                                {safeQty}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  isOutOfStock ||
                                  (rawMax != null && safeQty >= rawMax)
                                }
                                onClick={() => commitQty(safeQty + 1)}
                                aria-label="Increase quantity"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                        </div>
                      </section>

                    </li>
                  );
                })}
              </ul>

            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t px-6 py-4">
            {/* In the pinned footer, not the scrolling list: the subtotal
                is what the shopper checks before committing, and it used
                to scroll out of view with the items. */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-base font-semibold">{money(subtotal)}</span>
            </div>

            <Button className="w-full h-12" size="lg" asChild>
              <Link
                href="/checkout"
                onClick={async (e) => {
                  e.preventDefault();
                  const action = await dispatch(prepareForCheckout());

                  if (prepareForCheckout.rejected.match(action)) {
                    const msg =
                      (action.payload as any)?.message ??
                      (action.error as any)?.message ??
                      "Unable to start checkout";
                    toast.error(msg);
                    return;
                  }

                  const checkoutId = (action as any).payload?.id;
                  if (!checkoutId) return;

                  dispatch(closeCart());
                  queryClient.removeQueries({ queryKey: ["checkout"] });
                  queryClient.removeQueries({ queryKey: ["cart"] });
                  router.push(`/checkout/${checkoutId}`);
                }}
              >
                Checkout
              </Link>
            </Button>

            <Link
              href="/cart"
              className="block text-center text-sm underline underline-offset-4"
              onClick={() => dispatch(closeCart())}
            >
              View full cart
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
