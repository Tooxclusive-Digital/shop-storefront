"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag, X } from "lucide-react";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import {
  closeCart,
  openCart,
  selectCartCount,
  selectCartIsOpen,
} from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { BagLine } from "../../bag/bag-line";
import { useBag } from "../../bag/use-bag";
import { iconButton, solidButton, textLink } from "../../lib/styles";
import { wholeAmounts } from "../../product/product-price";
import { useReturnFocus } from "../../lib/use-return-focus";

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
  const focus = useReturnFocus();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const isOpen = useAppSelector(selectCartIsOpen);
  const { items, setQuantity, remove, checkOut } = useBag();
  const count = useAppSelector(selectCartCount);
  const linesTotal = useDisplayLinesTotal();

  // The bag page and checkout show the same list themselves.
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
              {items.map((item) => (
                <BagLine
                  key={`${item.slug}__${item.variantId ?? ""}`}
                  item={item}
                  setQuantity={(quantity) => setQuantity(item, quantity)}
                  remove={() => remove(item)}
                  onLeave={close}
                />
              ))}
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
