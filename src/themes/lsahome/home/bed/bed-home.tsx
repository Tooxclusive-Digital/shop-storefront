import { Suspense, type ReactNode } from "react";
import type {
  BedLayersSectionV1,
  BeddingSetsSectionV1,
  HomeSectionV1,
  MattressPairSectionV1,
  RoomTilesSectionV1,
  TowelWallSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { getProductBySlugWithVariations } from "@/features/Products/actions/products";
import { toBedProduct, type BedProduct } from "./bed-product";
import {
  BeddingSetsSection,
  BedLayersSection,
  BedSizeSection,
  MattressPairSection,
  TowelWallSection,
} from "./client";
import { HomeStoresSection } from "./home-stores-section";
import { RoomTilesSection } from "./room-tiles-section";

/**
 * The homepage that follows the size of the shopper's bed. Each section
 * loads its own products, so a slow one never holds up the page, and a
 * product taken off sale only takes itself out of its section.
 */

export const BED_HOME = new Set<HomeSectionV1["type"]>([
  "bedSizeSection",
  "bedLayersSection",
  "beddingSetsSection",
  "mattressPairSection",
  "towelWallSection",
  "roomTilesSection",
  "homeStoresSection",
]);

/** Each entry with its product; the ones no longer on sale are left out. */
async function withProducts<T extends { product: string }>(entries: T[]) {
  const loaded = await Promise.all(
    entries.map(async (entry) => {
      const product = entry.product
        ? await getProductBySlugWithVariations(entry.product)
        : null;
      const item = product ? toBedProduct(product) : null;
      return item?.variants.length ? [{ ...entry, item }] : [];
    }),
  );
  return loaded.flat() as (T & { item: BedProduct })[];
}

async function Layers({ config }: { config: BedLayersSectionV1 }) {
  const layers = await withProducts(config.layers ?? []);
  return layers.length ? (
    <BedLayersSection config={config} layers={layers} />
  ) : null;
}

async function Sets({ config }: { config: BeddingSetsSectionV1 }) {
  const collection = config.link?.collection;
  // A colour just added in the customiser may not have its picture yet.
  const pictured = (config.sets ?? []).map((set) => ({
    ...set,
    colors: (set.colors ?? []).filter((c) => c.src),
  }));
  const [sets, categories] = await Promise.all([
    withProducts(pictured.filter((set) => set.colors.length)),
    collection ? listStorefrontCategories() : [],
  ]);
  const count =
    categories.find((c) => c.slug === collection)?.productCount ?? null;
  return sets.length ? (
    <BeddingSetsSection config={config} sets={sets} count={count} />
  ) : null;
}

async function Mattresses({ config }: { config: MattressPairSectionV1 }) {
  const mattresses = await withProducts(
    (config.mattresses ?? []).filter((m) => m.layers?.length),
  );
  return mattresses.length ? (
    <MattressPairSection config={config} mattresses={mattresses} />
  ) : null;
}

async function Towels({ config }: { config: TowelWallSectionV1 }) {
  const [towel] = await withProducts([{ product: config.product }]);
  const hangs = config.colors?.some((c) =>
    towel?.item.variants.some(
      (v) => v.color?.toLowerCase() === c.name.toLowerCase(),
    ),
  );
  return hangs ? (
    <TowelWallSection config={config} product={towel.item} />
  ) : null;
}

async function Room({ config }: { config: RoomTilesSectionV1 }) {
  const categories = await listStorefrontCategories();
  const counts = Object.fromEntries(
    categories.map((c) => [c.slug, c.productCount ?? 0]),
  );
  const tiles = (config.tiles ?? []).filter((t) => t.href && t.image?.src);
  return tiles.length ? (
    <RoomTilesSection config={{ ...config, tiles }} counts={counts} />
  ) : null;
}

/** One of these sections, or null when the type belongs to another part. */
export function bedHomeSection(section: HomeSectionV1) {
  if ("enabled" in section && section.enabled === false) return null;

  const loading = (content: ReactNode, height: string) => (
    <Suspense fallback={<div aria-hidden className={height} />}>
      {content}
    </Suspense>
  );

  switch (section.type) {
    case "bedSizeSection":
      return <BedSizeSection config={section} />;
    case "bedLayersSection":
      return loading(<Layers config={section} />, "h-[900px]");
    case "beddingSetsSection":
      return loading(<Sets config={section} />, "h-[700px]");
    case "mattressPairSection":
      return loading(<Mattresses config={section} />, "h-[1200px] bg-primary");
    case "towelWallSection":
      return loading(<Towels config={section} />, "h-[900px]");
    case "roomTilesSection":
      return loading(<Room config={section} />, "h-[800px]");
    case "homeStoresSection":
      return <HomeStoresSection config={section} />;
    default:
      return null;
  }
}
