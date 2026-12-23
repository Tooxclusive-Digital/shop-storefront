import type { Metadata } from "next";
import { CartPageClient } from "@/features/cart/ui/cart-page-client";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { hasOwnCategoryPage } from "@/themes/category-pages";
import { getUpsellProducts } from "@/features/Products/actions/get-upsell-products";

export const metadata: Metadata = {
  title: "Your Cart",
};

// ✅ Needed so the random upsell pick below actually re-rolls per visit
// instead of being baked into a static render once.
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const config = await getStorefrontConfig();
  // A theme that shows them as a full row needs enough to fill it.
  const relatedProducts = await getUpsellProducts(
    hasOwnCategoryPage(config.meta?.themeKey) ? 4 : 2,
  );

  return <CartPageClient relatedProducts={relatedProducts} />;
}
