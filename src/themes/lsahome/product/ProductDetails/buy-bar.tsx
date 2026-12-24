"use client";

import { useCallback, useState } from "react";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cn } from "@/lib/utils";
import { button } from "../../home/bed/styles";
import { liftChatButton } from "../../layout/lift-chat-button";

/**
 * On phones and tablets the price and the button hold at the bottom of the
 * screen while the shopper is choosing. It must be the last child of what
 * it belongs to: at the end of that it lets go and moves off with the page.
 */
export function BuyBar({
  price,
  summary,
  cartButton,
}: {
  price: string | null;
  /** What is picked: "King". */
  summary?: string;
  cartButton: AddToCartButtonProps;
}) {
  const { canSee } = useCanSeePrice();
  const [holding, setHolding] = useState(true);
  // The end of what it belongs to. Once that is above the bottom of the
  // screen, the bar has let go.
  const end = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const watch = new IntersectionObserver(
      ([entry]) => setHolding(!entry.isIntersecting),
      { rootMargin: "100000px 0px 0px 0px" },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <div
        ref={holding ? liftChatButton : undefined}
        className="sticky bottom-0 z-40 flex items-center gap-4 border-t border-border bg-background px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-foreground md:px-8 lg:hidden"
      >
        {/* What the compare bar stands on. */}
        {holding ? (
          <style>{`@media (max-width: 63.99rem) { :root { --buy-bar: calc(3.6875rem + max(0.625rem, env(safe-area-inset-bottom))); --compare-safe: 0px; } }`}</style>
        ) : null}
        <div className="min-w-0 leading-[1.3]">
          {canSee ? (
            <p className="truncate text-base font-bold">
              {price ?? "Price unavailable"}
            </p>
          ) : null}
          {summary ? (
            <p className="truncate text-sm text-muted-foreground">{summary}</p>
          ) : null}
        </div>
        <AddToCartButton
          {...cartButton}
          size="lg"
          className={cn(
            button,
            "ml-auto h-12! min-h-12! w-[54%] shrink-0 px-4! text-base! disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
          )}
        />
      </div>
      <div ref={end} aria-hidden />
    </>
  );
}
