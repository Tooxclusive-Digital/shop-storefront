import React from "react";
import { ProductDetailsQuoteOne } from "./variants/Quote/product-details-quote-one";
import { ProductDetailsCartOne } from "./variants/Cart/product-details-cart-one";
import { Product } from "@/features/Products/types/products";
import { StorefrontConfigV1 } from "@/config/types/types";

type ProductUiConfig = NonNullable<
  NonNullable<NonNullable<StorefrontConfigV1["ui"]>["product"]>
>;

interface ProductDetailsProps {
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

  switch (configContext) {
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
          onActiveVariantImageChange={onActiveVariantImageChange}
          optionsAs={optionsAs}
        />
      );
    }
  }
};

export default ProductDetails;
