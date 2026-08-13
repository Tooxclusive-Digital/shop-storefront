import { ProductCard, type ProductCardProps } from "./product-card";

/**
 * lsahome has one product card design — no HOVER_ACTIONS/DEFAULT split
 * like modave. Kept as a thin export so the shape matches what the
 * ProductCardSwitch facade expects.
 */
export function ProductCardSwitch(props: ProductCardProps) {
  return <ProductCard {...props} />;
}
