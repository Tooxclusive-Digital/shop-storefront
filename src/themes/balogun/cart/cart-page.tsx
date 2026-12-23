"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import type { CartPageProps } from "@/features/cart/ui/cart-page-client";
import { useDisplayLinesTotal } from "@/features/display-currency/hooks/use-display-money";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { selectCartCount } from "@/store/cartSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useBag } from "../../adire/bag/use-bag";
import { isProductInStock } from "@/shared/utils/product-stock";
import { wholeAmounts } from "../../adire/product/product-price";
import {
  bandCorners,
  container,
  heading,
  solidButton,
  textLink,
} from "../lib/styles";
import { ProductRow } from "../product/product-row";
import { CartLine } from "./cart-line";

/** The cart on a page of its own: what is in it, and what it comes to. */
export function CartPage({ relatedProducts = [] }: CartPageProps) {
  // Only what can go in with the rest right now.
  const suggested = relatedProducts.filter(isProductInStock);
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const { status } = useSession();
  const { items, setQuantity, remove, checkOut } = useBag();
  const count = useAppSelector(selectCartCount);
  const linesTotal = useDisplayLinesTotal();

  useEffect(() => {
    dispatch(refreshCartAndHydrate());
  }, [dispatch]);

  // What is in the cart is only known in the browser.
  if (!hydrated) return <div className="min-h-[60svh]" />;

  const title = `${heading} text-[30px] leading-[1.08] lg:text-[42px]`;

  return (
    <div className="pb-10 text-[15px] lg:pb-[72px]">
      <div className={`${container} pt-5 lg:pt-8`}>
        {items.length === 0 ? (
          <>
            <h1 className={title}>Your cart</h1>
            <p className="mt-2 text-[16px]">There is nothing in it yet.</p>
            <Link href="/shop" className={`${solidButton} mt-5 max-lg:w-full`}>
              See all products
            </Link>
          </>
        ) : (
          <>
            <h1 className={title}>
              Your cart, {count} {count === 1 ? "item" : "items"}
            </h1>
            <div className="mt-3 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_416px] lg:items-start lg:gap-10">
              <ul className="border-t border-border">
                {items.map((item) => (
                  <CartLine
                    key={`${item.slug}__${item.variantId ?? ""}`}
                    item={item}
                    setQuantity={(quantity) => setQuantity(item, quantity)}
                    remove={() => remove(item)}
                    large
                  />
                ))}
              </ul>
              <div
                className={`mt-4 bg-secondary p-[18px] text-secondary-foreground lg:sticky lg:top-[calc(var(--balogun-header,0px)+1rem)] lg:mt-0 lg:p-[26px] ${bandCorners}`}
              >
                <p className="flex items-baseline justify-between gap-4">
                  <span className="text-[17px] font-bold">Subtotal</span>
                  <span className="text-[26px] leading-tight font-bold tabular-nums">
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
                  className={`${solidButton} mt-4 min-h-14 w-full text-[17px]`}
                >
                  Check out
                </button>
                {status === "unauthenticated" ? (
                  <p className="mt-3.5 text-muted-foreground">
                    <Link
                      href="/login"
                      className={`${textLink} text-foreground`}
                    >
                      Sign in
                    </Link>{" "}
                    to use a saved address, or check out as a guest.
                  </p>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>
      {suggested.length ? (
        <div className="pt-10 lg:pt-14">
          <ProductRow title="You may also like" products={suggested} />
        </div>
      ) : null}
    </div>
  );
}
