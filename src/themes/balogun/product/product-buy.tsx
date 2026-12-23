"use client";

import type { Product } from "@/features/Products/types/products";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppSelector } from "@/store/hooks";
import { useBuying } from "../../adire/product-page/use-buying";
import { wholeAmounts } from "../../adire/product/product-price";
import { solidButton } from "../lib/styles";
import { Options, StockLine } from "./options";

/** The choices and the button, for a product shown outside its own page. */
export function ProductBuy({
  product,
  onBought,
}: {
  product: Product;
  /** After it is in the cart. */
  onBought?: () => void;
}) {
  const buying = useBuying(product);
  const money = useDisplayLineMoney();
  const { canSee } = useCanSeePrice();
  const quotes = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context === "QUOTE",
  );

  if (!canSee && !quotes) return null;
  if (!isProductInStock(product) && !quotes)
    return <p className="mt-4 text-muted-foreground">Sold out for now</p>;

  const { price, unset } = buying;
  const each = Number.parseFloat(
    (price.onSale ? price.salePrice : price.regularPrice) ?? "",
  );
  const sum =
    canSee && !unset.length && each > 0
      ? `, ${wholeAmounts(money(each, buying.quantity))}`
      : "";

  return (
    <div className="mt-4">
      <Options buying={buying} named />
      <div aria-live="polite" className="mt-3 empty:hidden">
        <StockLine buying={buying} />
      </div>
      <button
        type="button"
        disabled={
          buying.adding || !buying.exists || (!buying.inStock && !quotes)
        }
        onClick={async () => {
          if (await buying.buy()) onBought?.();
        }}
        className={`${solidButton} mt-4 min-h-13 w-full`}
      >
        {quotes
          ? "Ask for a quote"
          : buying.adding
            ? "Adding"
            : buying.exists && !buying.inStock
              ? "Sold out"
              : `Add to cart${sum}`}
      </button>
    </div>
  );
}
