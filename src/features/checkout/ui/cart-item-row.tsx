"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { useThemeComponents } from "@/themes/theme-client-context";

interface CartItem {
  id: number | string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  attributes?: Record<string, string>;
}

export interface CartItemRowProps {
  item: CartItem;
  /** Takes it out of the order. Left out where the order can't change. */
  onRemove?: () => void;
  isRemoving?: boolean;
  removeDisabled?: boolean;
}

/** "Remove" under a product in the checkout, in every theme's line. */
export function RemoveItemButton({
  item,
  onRemove,
  isRemoving,
  removeDisabled,
  className,
}: CartItemRowProps & { className?: string }) {
  if (!onRemove) return null;
  return (
    <button
      type="button"
      onClick={onRemove}
      disabled={isRemoving || removeDisabled}
      aria-label={`Remove ${item.name}`}
      className={cn(
        // Taller than its text, so it is easy to press on a phone.
        "-mb-1.5 inline-flex min-h-8 items-center text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground disabled:opacity-50",
        className,
      )}
    >
      {isRemoving ? "Removing…" : "Remove"}
    </button>
  );
}

/** The active theme's own line in the order, or the one the themes share. */
export function CartItemRow(props: CartItemRowProps) {
  const Own = useThemeComponents()?.CheckoutItem;
  return Own ? <Own {...props} /> : <SharedItemRow {...props} />;
}

function SharedItemRow(props: CartItemRowProps) {
  const { item } = props;
  const lineMoney = useDisplayLineMoney();

  // The values alone, "Oak · King": the option names are obvious from
  // the values and "Colour: Oak, Size: King" doubled the line's length.
  const variant = Object.values(item.attributes ?? {})
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex items-center gap-4">
      {/* Image + quantity badge */}
      <div className="relative size-16 shrink-0 rounded-md border bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="64px"
            className="rounded-md object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
            No image
          </div>
        )}

        <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground/75 px-1.5 text-xs font-semibold text-background">
          {item.quantity}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-snug">{item.name}</p>
        {variant ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{variant}</p>
        ) : null}
        <RemoveItemButton {...props} />
      </div>

      <span className="shrink-0 text-sm font-medium tabular-nums">
        {lineMoney(item.unitPrice, item.quantity)}
      </span>
    </div>
  );
}
