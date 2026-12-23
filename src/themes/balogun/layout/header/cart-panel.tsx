"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import {
  closeCart,
  openCart,
  selectCartCount,
  selectCartIsOpen,
} from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useBag } from "../../../adire/bag/use-bag";
import { useReturnFocus } from "../../../adire/lib/use-return-focus";
import { wholeAmounts } from "../../../adire/product/product-price";
import { CartLine } from "../../cart/cart-line";
import { heading, iconButton, solidButton, textLink } from "../../lib/styles";

/** What is in the cart, over the page. */
export function CartPanel() {
  const focus = useReturnFocus();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const isOpen = useAppSelector(selectCartIsOpen);
  const count = useAppSelector(selectCartCount);
  const { items, setQuantity, remove, checkOut } = useBag();
  const linesTotal = useDisplayLinesTotal();

  // The cart page and checkout show the same list themselves.
  const covered = pathname === "/cart" || !!pathname?.startsWith("/checkout");
  const close = () => dispatch(closeCart());

  return (
    <Sheet
      open={isOpen && !covered}
      onOpenChange={(open) => dispatch(open ? openCart() : closeCart())}
    >
      <SheetContent
        {...focus}
        hideClose
        aria-describedby={undefined}
        className="w-full max-w-none gap-0 border-0 bg-background text-[15px] text-foreground sm:max-w-[440px]"
      >
        <div className="flex items-center justify-between border-b border-border py-2 pr-2 pl-4 lg:pl-5">
          <SheetTitle className={`${heading} text-[24px]`}>
            {count > 0
              ? `Your cart, ${count} ${count === 1 ? "item" : "items"}`
              : "Your cart"}
          </SheetTitle>
          <SheetClose className={iconButton} aria-label="Close">
            <X className="size-6" strokeWidth={1.8} />
          </SheetClose>
        </div>

        {items.length === 0 ? (
          <div className="px-4 pt-5 lg:px-5">
            <p className="text-[16px]">There is nothing in it yet.</p>
            <Link
              href="/shop"
              onClick={close}
              className={`${solidButton} mt-5 w-full`}
            >
              See all products
            </Link>
          </div>
        ) : (
          <>
            <ul className="min-h-0 flex-1 overflow-y-auto px-4 lg:px-5">
              {items.map((item) => (
                <CartLine
                  key={`${item.slug}__${item.variantId ?? ""}`}
                  item={item}
                  setQuantity={(quantity) => setQuantity(item, quantity)}
                  remove={() => remove(item)}
                  onLeave={close}
                />
              ))}
            </ul>
            <div className="bg-secondary px-4 pt-4 pb-[max(1.125rem,env(safe-area-inset-bottom))] text-secondary-foreground lg:px-5">
              <p className="flex items-baseline justify-between">
                <span className="text-[16px] font-semibold">Subtotal</span>
                <span className="text-[22px] font-bold tabular-nums">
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
              <p className="text-muted-foreground">
                Delivery is worked out at checkout
              </p>
              <button
                type="button"
                onClick={checkOut}
                className={`${solidButton} mt-3 min-h-13 w-full`}
              >
                Check out
              </button>
              <p className="mt-1 text-center">
                <Link
                  href="/cart"
                  onClick={close}
                  className={`${textLink} inline-block py-2.5`}
                >
                  See the full cart
                </Link>
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
