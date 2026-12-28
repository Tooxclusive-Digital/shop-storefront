"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Product } from "@/features/Products/types/products";
import type { StorefrontService } from "@/features/Services/types/services";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { useMoney } from "@/shared/hooks/use-money";
import { wholeAmounts } from "@/shared/utils/format-money";
import { useAppSelector } from "@/store/hooks";
import { useAddToBag } from "@/themes/adire/product/use-add-to-bag";
import { canGoWithBooking, lookTotal, withWords } from "../../../booking/look";
import { BUTTON_PRIMARY, LINK } from "../../ui";

/**
 * Books the service with its products: they go in the basket and the shopper
 * goes on to pick a time. The basket is paid for on its own, so the shopper
 * is told what is in it. A product with something to choose, or sold out,
 * is left to its own page.
 */
export function LookActions({
  service,
  products,
}: {
  service: StorefrontService;
  products: Product[];
}) {
  const { add } = useAddToBag();
  const router = useRouter();
  const money = useMoney();
  const { active: converting } = useDisplayCurrency();
  const { canSee, priceRange } = useCanSeePrice();
  const [busy, setBusy] = useState(false);
  const inBasket = useAppSelector((s) => s.cart.items);
  const byQuote = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context === "QUOTE",
  );

  const href = `/services/${service.slug}`;
  const ready = byQuote || !canSee ? [] : products.filter(canGoWithBooking);
  if (!ready.length) {
    return (
      <Link href={href} className={`${BUTTON_PRIMARY} mt-6`}>
        Book {service.name}
      </Link>
    );
  }

  // One currency only: services are always shown in the shop's own.
  const total = converting || priceRange ? null : lookTotal(service, ready);

  const book = async () => {
    setBusy(true);
    let added = 0;
    // One at a time: the first add may be what starts the basket.
    for (const product of ready) {
      if (inBasket.some((line) => line.slug === product.slug)) continue;
      const variation = product.variations?.[0] ?? null;
      if (await add(product, variation, undefined, undefined, true)) added += 1;
    }
    if (added)
      toast.success(
        `${added === 1 ? "1 product is" : `${added} products are`} in your basket. Now pick a time.`,
      );
    router.push(href);
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
      <button
        type="button"
        onClick={book}
        disabled={busy}
        className={BUTTON_PRIMARY}
      >
        {withWords(ready, products.length)}
        {total === null ? null : `, ${wholeAmounts(money(total))}`}
      </button>
      <Link href={href} className={LINK}>
        Just the booking
      </Link>
    </div>
  );
}
