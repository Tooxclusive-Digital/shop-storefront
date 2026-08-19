import type { Metadata } from "next";
import { ComparePageClient } from "@/themes/lsahome/product/ProductCompare/compare-page-client";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return {
    title: `Compare | ${config.store.name}`,
    description: "Compare products side by side.",
  };
}

export default function ComparePage() {
  return <ComparePageClient />;
}
