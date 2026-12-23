"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { BundleSelectionsList } from "@/features/cart/ui/bundle-selections-list";
import { OneOrderLimit } from "@/features/cart/ui/one-order-limit";
import {
  useDisplayLineMoney,
  useDisplayLinesTotal,
} from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { prepareForCheckout } from "@/store/cart-commands";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { removeItemAndSync, setQtyAndSync } from "@/store/cart-sync-thunk";
import {
  closeCart,
  openCart,
  selectCartCount,
  selectCartIsOpen,
  selectCartItems,
} from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { iconButton, solidButton, textLink } from "../../lib/styles";
import { wholeAmounts } from "../../product/product-price";

type Failed = {
  payload?: unknown;
  error?: { message?: string };
};

const reason = (action: Failed, otherwise: string) =>
  (action.payload as { message?: string } | undefined)?.message ??
  action.error?.message ??
  otherwise;

/**
 * "Linen Trousers" from "Linen Trousers - Mustard / XS": the basket names
 * a line by its options too, and those are written underneath already.
 */
const nameWithoutOptions = (name: string, options: string[]) => {
  const at = name.lastIndexOf(" - ");
  if (at < 1 || !options.length) return name;
  const tail = name.slice(at + 3).split(" / ");
  return tail.every((t) => options.includes(t.trim()))
    ? name.slice(0, at)
    : name;
};

/** The Bag button in the header: words on a laptop, an icon on a phone. */
export function BagButton() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const count = useAppSelector(selectCartCount);

  const open = () => {
    // The full bag is already on the page there.
    if (pathname === "/cart") return;
    if (pathname?.startsWith("/checkout")) {
      router.push("/cart");
      return;
    }
    dispatch(openCart());
    dispatch(refreshCartAndHydrate());
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="hidden cursor-pointer py-2 font-medium underline-offset-[6px] hover:underline lg:block"
      >
        Bag{count > 0 ? `, ${count}` : ""}
      </button>
      <button
        type="button"
        onClick={open}
        aria-label={count > 0 ? `Bag, ${count} items` : "Bag"}
        className={`${iconButton} relative lg:hidden`}
      >
        <ShoppingBag className="size-[23px]" strokeWidth={1.5} />
        {count > 0 ? (
          <span className="absolute top-1 right-0.5 min-w-[17px] rounded-full bg-primary px-1 text-center text-[12px] leading-[17px] text-primary-foreground">
            {count}
          </span>
        ) : null}
      </button>
    </>
  );
}

/** What is in the bag, over the page. */
export function BagPanel() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isOpen = useAppSelector(selectCartIsOpen);
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const lineMoney = useDisplayLineMoney();
  const linesTotal = useDisplayLinesTotal();

  // The bag page and checkout show the same list themselves.
  const covered = pathname === "/cart" || !!pathname?.startsWith("/checkout");
  const close = () => dispatch(closeCart());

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
    close();
    queryClient.removeQueries({ queryKey: ["checkout"] });
    queryClient.removeQueries({ queryKey: ["cart"] });
    router.push(`/checkout/${id}`);
  };

  return (
    <Sheet
      open={isOpen && !covered}
      onOpenChange={(open) => dispatch(open ? openCart() : closeCart())}
    >
      <SheetContent
        hideClose
        aria-describedby={undefined}
        className="w-full max-w-none gap-0 border-0 bg-background text-[16px] text-foreground sm:max-w-[460px] lg:text-[17px]"
      >
        <div className="flex items-center justify-between py-3 pr-2 pl-4 lg:pl-6">
          <SheetTitle className="font-heading text-[28px] leading-tight font-normal">
            {count > 0
              ? `Your bag, ${count} ${count === 1 ? "item" : "items"}`
              : "Your bag"}
          </SheetTitle>
          <SheetClose className={iconButton} aria-label="Close">
            <X className="size-6" strokeWidth={1.5} />
          </SheetClose>
        </div>

        {items.length === 0 ? (
          <div className="px-4 lg:px-6">
            <p>There is nothing in it yet.</p>
            <Link
              href="/shop"
              onClick={close}
              className={`${solidButton} mt-6 w-full`}
            >
              See everything in the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="mx-4 min-h-0 flex-1 overflow-y-auto border-t border-border lg:mx-6">
              {items.map((item) => {
                const quantity = Math.max(1, Number(item.quantity ?? 1));
                const max =
                  typeof item.maxQty === "number" ? item.maxQty : null;
                const soldOut = max !== null && max <= 0;
                const options = Object.values(
                  (item.attributes ?? {}) as Record<string, string | null>,
                ).filter((value): value is string => !!value);
                const name = nameWithoutOptions(
                  item.name ?? item.slug,
                  options,
                );
                const href = `/products/${item.slug}`;

                return (
                  <li
                    key={`${item.slug}__${item.variantId ?? ""}`}
                    className="grid grid-cols-[92px_1fr] gap-3.5 border-b border-border py-4"
                  >
                    <Link href={href} onClick={close} tabIndex={-1} aria-hidden>
                      <span className="relative block h-[116px] bg-secondary">
                        <Image
                          src={item.image || PRODUCT_IMAGE_PLACEHOLDER}
                          alt=""
                          fill
                          sizes="92px"
                          className="object-cover object-[50%_20%]"
                        />
                      </span>
                    </Link>
                    <div className="flex min-w-0 flex-col justify-between gap-2">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={href}
                            onClick={close}
                            className="leading-[1.3] font-medium underline-offset-4 hover:underline"
                          >
                            {name}
                          </Link>
                          {options.length ? (
                            <p className="text-muted-foreground">
                              {options.join(", ")}
                            </p>
                          ) : null}
                          {item.bundleSelections ? (
                            <BundleSelectionsList
                              selections={item.bundleSelections}
                              onNavigate={close}
                            />
                          ) : null}
                          {soldOut ? (
                            <p className="text-destructive">Sold out</p>
                          ) : max !== null &&
                            !item.bundleSelections &&
                            quantity >= max ? (
                            <OneOrderLimit
                              max={max}
                              name={item.name}
                              slug={item.slug}
                              className="mt-1"
                              onChat={close}
                            />
                          ) : null}
                        </div>
                        <p className="shrink-0 text-right leading-[1.3]">
                          {wholeAmounts(
                            lineMoney(item.unitPrice ?? 0, quantity),
                          )}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-[var(--radius)] border border-foreground/30">
                          <button
                            type="button"
                            className={iconButton}
                            aria-label={`One fewer ${name}`}
                            disabled={quantity <= 1 || soldOut}
                            onClick={() => setQuantity(item, quantity - 1)}
                          >
                            <Minus className="size-[18px]" strokeWidth={1.5} />
                          </button>
                          <span
                            className="min-w-5 text-center font-medium tabular-nums"
                            aria-label={`${quantity} in your bag`}
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className={iconButton}
                            aria-label={`One more ${name}`}
                            disabled={
                              soldOut || max === null || quantity >= max
                            }
                            onClick={() => setQuantity(item, quantity + 1)}
                          >
                            <Plus className="size-[18px]" strokeWidth={1.5} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(item)}
                          aria-label={`Remove ${name}`}
                          className={`${textLink} h-11 cursor-pointer text-[16px]`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-border px-4 pt-3.5 pb-[max(1.125rem,env(safe-area-inset-bottom))] lg:px-6">
              <p className="flex justify-between text-[20px]">
                <span>Subtotal</span>
                <span className="font-medium">
                  {wholeAmounts(
                    linesTotal(
                      items.map((i) => ({
                        unitPrice: i.unitPrice ?? 0,
                        quantity: Number(i.quantity ?? 0),
                      })),
                    ),
                  )}
                </span>
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Delivery is worked out at checkout
              </p>
              <button
                type="button"
                onClick={checkOut}
                className={`${solidButton} mt-3 min-h-14 w-full text-[18px]`}
              >
                Check out
              </button>
              <p className="mt-2.5 text-center">
                <Link href="/cart" onClick={close} className={textLink}>
                  See the full bag
                </Link>
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
