import type { Product } from "@/features/Products/types/products";
import { isProductInStock } from "@/shared/utils/product-stock";

/** A product from any list as a card takes it. */
export const cardProps = (product: Product) => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  permalink: product.permalink,
  imageSrc: product.images?.[0]?.src,
  priceHtml: product.price_html,
  averageRating: Number(product.average_rating ?? 0),
  ratingCount: product.rating_count ?? 0,
  quickViewProduct: product,
  regularPrice: product.regular_price,
  salePrice: product.sale_price,
  onSale: product.on_sale,
  inStock: isProductInStock(product),
});
