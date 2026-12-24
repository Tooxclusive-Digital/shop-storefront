"use client";

import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cn } from "@/lib/utils";
import { button } from "../../home/bed/styles";
import { liftChatButton } from "../../layout/lift-chat-button";

/**
 * On phones and tablets the price and the button stay at the bottom of the
 * screen from the start. It must be the last child of the page: it lets go
 * at the end of that, so it never covers the footer.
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
  return (
    <div
      ref={liftChatButton}
      className="sticky bottom-0 z-40 flex items-center gap-4 border-t border-border bg-background px-5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-foreground md:px-8 lg:hidden"
    >
      {/* What the compare bar stands on. */}
      <style>{`@media (max-width: 63.99rem) { :root { --buy-bar: 4.3rem; } }`}</style>
      <div className="min-w-0 leading-[1.3]">
        {canSee ? (
          <p className="truncate text-base font-bold">{price ?? "Price unavailable"}</p>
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
  );
}
