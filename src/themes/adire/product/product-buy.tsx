"use client";

import { useState } from "react";
import type { Product } from "@/features/Products/types/products";
import {
  findVariation,
  pickableOptions,
  pickedAttributes,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useAppSelector } from "@/store/hooks";
import { solidButton } from "../lib/styles";
import { ProductChoices } from "./product-choices";
import { useAddToBag } from "./use-add-to-bag";

/** Choose and add, for one product shown large on the home page. */
export function ProductBuy({ product }: { product: Product }) {
  const [picks, setPicks] = useState<Picks>({});
  const [missing, setMissing] = useState(false);
  const { add, adding } = useAddToBag();
  const { canSee } = useCanSeePrice();
  const ui = useAppSelector((s) => s.runtimeConfig.ui.product);

  if (!canSee || (ui.productDetails?.context ?? "CART") !== "CART") return null;
  if (!isProductInStock(product))
    return <p className="mt-5 text-muted-foreground">Sold out for now</p>;

  const options = pickableOptions(product.attributes);
  const unset = options.filter((o) => !picks[o.name]);

  const addIt = async () => {
    if (unset.length) {
      setMissing(true);
      return;
    }
    const variation = options.length
      ? findVariation(product.variations, picks)
      : null;
    if (options.length && !variation) return;
    await add(product, variation, pickedAttributes(options, picks));
  };

  return (
    <div className="mt-5">
      {product.type === "bundle" ? null : (
        <ProductChoices
          product={product}
          picks={picks}
          missing={missing}
          onPick={(option, value) =>
            setPicks((all) => ({ ...all, [option]: value }))
          }
        />
      )}
      <button
        type="button"
        disabled={adding}
        onClick={addIt}
        className={`${solidButton} mt-5 w-full lg:w-auto lg:min-w-60`}
      >
        {product.type === "bundle"
          ? "See what is in it"
          : adding
            ? "Adding"
            : "Add to bag"}
      </button>
      <p aria-live="polite" className="mt-2 text-[16px] text-destructive">
        {missing && unset.length
          ? `Choose a ${unset[0].name.toLowerCase()} first.`
          : ""}
      </p>
    </div>
  );
}
