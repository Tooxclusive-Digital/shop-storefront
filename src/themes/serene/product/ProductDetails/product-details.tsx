import React, { useMemo } from "react";
import { ProductDetailsQuoteOne } from "./variants/Quote/product-details-quote-one";
import { ProductDetailsCartOne } from "./variants/Cart/product-details-cart-one";
import { Product } from "@/features/Products/types/products";
import { StorefrontConfigV1 } from "@/config/types/types";
import { isProductInStock } from "@/shared/utils/product-stock";

type ProductUiConfig = NonNullable<
  NonNullable<NonNullable<StorefrontConfigV1["ui"]>["product"]>
>;

interface ProductDetailsProps {
  /** In stock: add to cart. Out of stock: pre-order or ask for a quote,
   * whatever the shop's product setting says. The product page sets this;
   * quick view follows the setting. */
  stockDecides?: boolean;
  config?: ProductUiConfig;
  product: Product;
  selectedColor: string | null;
  setSelectedColor: (color: string | null) => void;
  isModal?: boolean;
  onAddedToCart?: () => void;
  onActiveVariantImageChange?: (src: string | null) => void;
  /** Non-colour options as buttons (default) or dropdowns (venam). */
  optionsAs?: "buttons" | "dropdown";
}

const ProductDetails = ({
  stockDecides = false,
  config,
  product,
  selectedColor,
  setSelectedColor,
  isModal,
  onAddedToCart,
  onActiveVariantImageChange,
  optionsAs,
}: ProductDetailsProps) => {
  const configContext = config?.productDetails?.context ?? "CART";
  const showInfoSections = config?.productDetails?.showInfoSections ?? true;

  const effectiveContext = useMemo(() => {
    if (!stockDecides) return configContext;
    return isProductInStock(product) ? "CART" : "QUOTE";
  }, [stockDecides, configContext, product]);

  switch (effectiveContext) {
    case "QUOTE": {
      return (
        <ProductDetailsQuoteOne
          product={product}
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          isModal={isModal}
          onAddedToCart={onAddedToCart}
          showInfoSections={showInfoSections}
          onActiveVariantImageChange={onActiveVariantImageChange}
          optionsAs={optionsAs}
        />
      );
    }

    case "CART":
    default: {
      return (
        <ProductDetailsCartOne
          product={product}
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          isModal={isModal}
          onAddedToCart={onAddedToCart}
          showInfoSections={showInfoSections}
          stockDecides={stockDecides}
          onActiveVariantImageChange={onActiveVariantImageChange}
          optionsAs={optionsAs}
        />
      );
    }
  }
};

export default ProductDetails;
