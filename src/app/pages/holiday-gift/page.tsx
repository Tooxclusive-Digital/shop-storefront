import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getTheme } from "@/themes/registry";
import { listCollectionProducts } from "@/features/Collections/actions/get-collections";
import type { Product as WooProduct } from "@/features/Products/types/products";
import {
  HolidayGiftPageClient,
  type HolidayGiftBox,
} from "@/themes/lsahome/holiday-gift/holiday-gift-page-client";
import {
  HOLIDAY_GIFT_COLLECTION_SLUG,
  HOLIDAY_GIFT_IMAGES,
} from "@/themes/lsahome/holiday-gift/holiday-gift-content";
import { loadOtherGiftItems } from "@/themes/lsahome/holiday-gift/other-gift-items";

// lsahome's page only: its copy is about LSA's own gift boxes.
async function lsahomeConfigOrNotFound() {
  const config = await getStorefrontConfig();
  if (getTheme(config).key !== "lsahome") notFound();
  return config;
}

function toGiftBox(p: WooProduct): HolidayGiftBox | null {
  const price = Number(p.price);
  if (!Number.isFinite(price) || price <= 0) return null;
  const image = p.images?.[0];
  return {
    slug: p.slug,
    name: p.name,
    price,
    // The bundle's price_html reads "₦381,000.00 – ₦386,000.00" when its
    // picks change the price.
    hasRange: /[–-]/.test(p.price_html ?? ""),
    soldOut: p.stock_status === "outofstock",
    image: image?.src ? { src: image.src, alt: image.alt || p.name } : null,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await lsahomeConfigOrNotFound();

  // buildMetadata adds the store name to the title.
  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: "Holiday Gifts",
      description:
        "Gift boxes of robes, linens and fragrance. Choose the scents and colours, and we pack each one by hand.",
      ogImage: {
        url: HOLIDAY_GIFT_IMAGES.heroDesktop.src,
        alt: HOLIDAY_GIFT_IMAGES.heroDesktop.alt,
      },
    },
  });
}

export default async function HolidayGiftPage() {
  await lsahomeConfigOrNotFound();

  const [{ products }, otherGifts] = await Promise.all([
    listCollectionProducts(HOLIDAY_GIFT_COLLECTION_SLUG, {
      perPage: 48,
      includeChildren: false,
    }),
    loadOtherGiftItems(),
  ]);

  const boxes = (products ?? [])
    .map((p: WooProduct) => toGiftBox(p))
    .filter((b): b is HolidayGiftBox => b != null);

  return <HolidayGiftPageClient boxes={boxes} otherGifts={otherGifts} />;
}
