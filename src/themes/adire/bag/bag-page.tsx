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
import { container, solidButton, textLink } from "../lib/styles";
import { ProductRow } from "../product/product-row";
import { wholeAmounts } from "../product/product-price";
import { BagLine } from "./bag-line";
import { useBag } from "./use-bag";

/** The bag on a page of its own: what is in it, and what it comes to. */
export function BagPage({ relatedProducts = [] }: CartPageProps) {
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const { status } = useSession();
  const { items, setQuantity, remove, checkOut } = useBag();
  const count = useAppSelector(selectCartCount);
  const linesTotal = useDisplayLinesTotal();

  useEffect(() => {
    dispatch(refreshCartAndHydrate());
  }, [dispatch]);

  // What is in the bag is only known in the browser.
  if (!hydrated) return <div className="min-h-[60svh]" />;

  const heading =
    "font-heading text-[34px] leading-[1.1] font-normal tracking-[-0.015em] lg:text-[46px]";

  return (
    <div className="pb-16 text-[16px] lg:pb-28 lg:text-[17px]">
      <div className={`${container} pt-7 lg:pt-12`}>
        {items.length === 0 ? (
          <>
            <h1 className={heading}>Your bag</h1>
            <p className="mt-3">There is nothing in it yet.</p>
            <Link href="/shop" className={`${solidButton} mt-6 max-lg:w-full`}>
              See everything in the shop
            </Link>
          </>
        ) : (
          <>
            <h1 className={heading}>
              Your bag, {count} {count === 1 ? "item" : "items"}
            </h1>
            <div className="mt-5 lg:mt-9 lg:grid lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start lg:gap-x-14">
              <ul className="border-t border-border">
                {items.map((item) => (
                  <BagLine
                    key={`${item.slug}__${item.variantId ?? ""}`}
                    item={item}
                    setQuantity={(quantity) => setQuantity(item, quantity)}
                    remove={() => remove(item)}
                    large
                  />
                ))}
              </ul>
              <div className="mt-6 lg:sticky lg:top-28 lg:mt-0 lg:border-t lg:border-border lg:pt-6">
                <p className="flex justify-between text-[20px] lg:text-[22px]">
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
                  className={`${solidButton} mt-4 min-h-14 w-full text-[18px] lg:min-h-15`}
                >
                  Check out
                </button>
                {status === "unauthenticated" ? (
                  <p className="mt-4 text-muted-foreground">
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
      {relatedProducts.length ? (
        <div className="pt-14 lg:pt-24">
          <ProductRow title="You may also like" products={relatedProducts} />
        </div>
      ) : null}
    </div>
  );
}
