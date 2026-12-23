"use client";

import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { openCart, selectCartCount, selectCartItems } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { wholeAmounts } from "../../../adire/product/product-price";
import { iconButton, photoCorners } from "../../lib/styles";

/** Opens the cart over the page, or its own page from the checkout. */
export function useOpenCart() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  return () => {
    // The full cart is already on the page there.
    if (pathname === "/cart") return;
    if (pathname?.startsWith("/checkout")) {
      router.push("/cart");
      return;
    }
    dispatch(openCart());
    dispatch(refreshCartAndHydrate());
  };
}

/** How many products are in the cart, on an icon. */
export function CartCount({ className = "" }: { className?: string }) {
  const count = useAppSelector(selectCartCount);
  return count > 0 ? (
    <span
      aria-hidden
      className={`absolute min-w-[18px] rounded-full bg-accent px-1 text-center text-[12px] leading-[18px] font-bold text-accent-foreground ${className}`}
    >
      {count}
    </span>
  ) : null;
}

export const cartLabel = (count: number) =>
  count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart";

/** The cart in the header: on a laptop, with what it comes to so far. */
export function CartButton({ onPhone }: { onPhone: boolean }) {
  const open = useOpenCart();
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const total = useDisplayLinesTotal();
  const worth = count
    ? wholeAmounts(
        total(
          items.map((i) => ({
            unitPrice: i.unitPrice ?? 0,
            quantity: Number(i.quantity ?? 0),
          })),
        ),
      )
    : null;

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={worth ? `${cartLabel(count)}, ${worth}` : "Cart"}
        className={`hidden h-11 cursor-pointer items-center gap-2 bg-primary-foreground px-3.5 font-bold text-primary hover:bg-primary-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current lg:flex ${photoCorners}`}
      >
        <ShoppingBag className="size-[21px]" strokeWidth={1.8} aria-hidden />
        <span className="tabular-nums">{worth ?? "Cart"}</span>
      </button>
      {onPhone ? (
        <button
          type="button"
          onClick={open}
          aria-label={cartLabel(count)}
          className={`${iconButton} relative -mr-2 text-current! lg:hidden`}
        >
          <ShoppingBag className="size-6" strokeWidth={1.7} aria-hidden />
          <CartCount className="top-0.5 right-0" />
        </button>
      ) : null}
    </>
  );
}
