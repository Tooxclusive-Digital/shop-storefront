import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getRequestBaseUrl } from "@/shared/seo/get-request-base-url";
import { listCollectionProducts } from "@/features/Collections/actions/get-collections";
import type { Product as WooProduct } from "@/features/Products/types/products";
import { getRoomPageConfig } from "@/themes/lsahome/rooms/data/room-pages";
import { RoomPageClient } from "@/themes/lsahome/rooms/room-page-client";
import { LSAHOME_DEMO_CATALOG } from "@/themes/lsahome/data/demo-catalog";
import { LSAHOME_ROOM_DEMO_CATEGORY_SLUGS } from "@/themes/lsahome/rooms/data/room-demo-categories";

// LSA Home's real store now has the 14 room-section categories (see
// backend/scratch/lsahome-room-categories-insert.sql) and the stale
// override snapshot has been reset, so this reads live data. Flip back to
// true only for local-preset preview against a store with no real catalog.
const USE_DEMO_PRODUCTS = false;

async function resolveHotspotProduct(
  categorySlug: string,
): Promise<WooProduct | null> {
  const products = await resolveSectionProducts(categorySlug);
  return products[0] ?? null;
}

async function resolveSectionProducts(categorySlug: string): Promise<WooProduct[]> {
  if (USE_DEMO_PRODUCTS) {
    const demoSlugs = LSAHOME_ROOM_DEMO_CATEGORY_SLUGS[categorySlug] ?? [];
    return demoSlugs
      .map((s) => LSAHOME_DEMO_CATALOG.find((p) => p.slug === s))
      .filter((p): p is WooProduct => p != null);
  }

  const { products } = await listCollectionProducts(categorySlug, {
    perPage: 12,
    includeChildren: false,
  });
  return products ?? [];
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const [config, room] = await Promise.all([
    getStorefrontConfig(),
    Promise.resolve(getRoomPageConfig(slug)),
  ]);

  const storeName = config.store?.name ?? "Store";
  const baseUrl = await getRequestBaseUrl();
  const canonical = baseUrl
    ? `${baseUrl}/rooms/${encodeURIComponent(slug)}`
    : `/rooms/${encodeURIComponent(slug)}`;

  if (!room) {
    return {
      title: `${slug} | ${storeName}`,
      robots: { index: false, follow: false },
      alternates: { canonical },
    };
  }

  const pageSeo = {
    title: room.metaTitle ?? `${room.name} | ${storeName}`,
    description:
      room.metaDescription ??
      `Shop everything for your ${room.name.toLowerCase()} at ${storeName}.`,
    ogImage: { url: room.hero.image.src, alt: room.hero.image.alt },
  };

  const base = await buildMetadata({
    globalSeo: config.seo,
    pageSeo,
  });

  return {
    ...base,
    alternates: { canonical },
  };
}

export default async function RoomPage({ params }: PageProps) {
  const { slug } = await params;
  const room = getRoomPageConfig(slug);

  if (!room) return notFound();

  const hotspotCategorySlugs = Array.from(
    new Set(room.hero.hotspots.map((h) => h.categorySlug)),
  );

  const [hotspotProducts, curatedSections] = await Promise.all([
    Promise.all(hotspotCategorySlugs.map(resolveHotspotProduct)),
    Promise.all(
      room.curatedSections.map(async (s) => ({
        ...s,
        products: await resolveSectionProducts(s.categorySlug),
      })),
    ),
  ]);

  const productByHotspotCategory = new Map(
    hotspotCategorySlugs
      .map((s, i) => [s, hotspotProducts[i]] as const)
      .filter((entry): entry is [string, WooProduct] => entry[1] != null),
  );

  const hotspotsResolved = room.hero.hotspots.map((h) => ({
    ...h,
    product: productByHotspotCategory.get(h.categorySlug),
  }));

  const curatedSectionsResolved = curatedSections.filter(
    (s) => s.products.length > 0,
  );

  return (
    <RoomPageClient
      room={room}
      hotspots={hotspotsResolved}
      curatedSections={curatedSectionsResolved}
    />
  );
}
