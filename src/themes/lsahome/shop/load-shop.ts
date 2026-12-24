import type { ShopPageSettingsV1 } from "@/config/types/pages/Collections/collections-page.types";
import {
  listStorefrontCategories,
  type StorefrontCategory,
} from "@/features/Collections/actions/get-collections";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { rank, rowOf, type Row } from "../collections/category/rows";
import { FAMILIES } from "../product/ProductCard/colours";
import { toItem } from "../product/ProductCard/offer";
import {
  isWide,
  mixed,
  slugsOf,
  type Department,
  type Photo,
  type Place,
  type ShopData,
} from "./catalogue";

const PHOTOS: Record<string, Photo> = {
  sleep: {
    src: "/images/lsahome/bed/department-sleep.webp",
    focus: "88% 50%",
  },
  bath: { src: "/images/lsahome/bed/department-bath.webp" },
  living: {
    src: "/images/lsahome/bed/department-living.webp",
    focus: "50% 34%",
  },
  "christmas-gift-set": { src: "/images/lsahome/bed/department-gifts.webp" },
};

const PAGE = 250;

async function everyProduct() {
  const all: Product[] = [];
  for (;;) {
    const page = await listProducts({ limit: PAGE, offset: all.length });
    all.push(...(page as Product[]));
    if (page.length < PAGE) return all;
  }
}

/** Round amounts that each let in a fair part more of the shop. */
function priceSteps(prices: number[]): number[] {
  const known = prices.filter((n) => n > 0).sort((a, b) => a - b);
  if (!known.length) return [];
  const part = (n: number) => known.filter((p) => p <= n).length / known.length;
  const steps: number[] = [];
  const last = known[known.length - 1];
  for (let ten = 10 ** Math.floor(Math.log10(known[0])); ten < last; ten *= 10)
    for (const n of [ten, ten * 2.5, ten * 5]) {
      const more = part(n) - (steps.length ? part(steps[steps.length - 1]) : 0);
      if (more >= 0.08 && part(n) <= 0.96) steps.push(n);
    }
  return steps;
}

/** The shop page: its departments, and the products it opens with. */
export async function loadShop({
  whole,
  settings,
}: {
  /** Send every product now, for a page that opens with something picked. */
  whole: boolean;
  settings?: ShopPageSettingsV1;
}): Promise<ShopData> {
  const [products, categories] = await Promise.all([
    everyProduct(),
    listStorefrontCategories(),
  ]);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const above: ShopData["above"] = {};
  for (const c of categories) {
    const trail: string[] = [];
    let at: StorefrontCategory | undefined = c;
    while (at && !trail.includes(at.slug)) {
      trail.push(at.slug);
      at = at.parentId ? byId.get(at.parentId) : undefined;
    }
    above[c.id] = trail;
  }

  const rows = products.flatMap((p) => rowOf(toItem(p), null, null) ?? []);
  const inside = new Map<string, Row[]>();
  const tops = new Set(
    categories
      .filter((c) => !c.parentId || !byId.has(c.parentId))
      .map((c) => c.slug),
  );
  /** Top categories that something is in and in no other. */
  const needed = new Set<string>();
  for (const row of rows) {
    const slugs = slugsOf(row.item.product, above);
    for (const slug of slugs)
      inside.set(slug, [...(inside.get(slug) ?? []), row]);
    const own = [...slugs].filter((s) => tops.has(s));
    if (own.length === 1) needed.add(own[0]);
  }

  const placeOf = (c: StorefrontCategory): Place => ({
    slug: c.slug,
    name: c.name,
    href: getCategoryHref({
      slug: c.slug,
      parentId: c.parentId ?? null,
      isHub: c.hasChildren,
    }),
  });
  const under = (id: string): StorefrontCategory[] =>
    categories
      .filter((c) => c.parentId === id)
      .flatMap((c) => (c.hasChildren ? under(c.id) : [c]));

  // "Best sellers" holds only what the others do, so it is no department.
  const heads = categories
    .filter((c) => tops.has(c.slug) && inside.has(c.slug))
    .filter((c) => c.hasChildren || needed.has(c.slug))
    .filter((c) => settings?.departments?.[c.slug]?.hidden !== true)
    .sort((a, b) => Number(b.hasChildren) - Number(a.hasChildren));

  const shown = new Set<string>();
  let at = 0;
  const departments = heads.map((c): Department => {
    const list = mixed(inside.get(c.slug) ?? [], above);
    const ids = list
      .map((r) => String(r.item.product.id))
      .filter((id) => !shown.has(id));
    // Nothing to show of it yet, so it is only named on the board.
    const first = list.some((r) => rank(r) === 0)
      ? ids.slice(0, isWide(at, ids.length) ? 8 : 4)
      : [];
    if (first.length) at += 1;
    first.forEach((id) => shown.add(id));
    const own = settings?.departments?.[c.slug]?.photo?.src;
    return {
      ...placeOf(c),
      hub: c.hasChildren,
      places: under(c.id)
        .filter((p) => inside.has(p.slug))
        .map(placeOf),
      photo: own
        ? { src: own }
        : (PHOTOS[c.slug] ?? (c.imageUrl ? { src: c.imageUrl } : null)),
      first,
    };
  });

  const colours = new Set(
    rows.flatMap((r) => r.item.shades.flatMap((s) => s.families)),
  );
  return {
    products: whole
      ? products
      : products.filter((p) => shown.has(String(p.id))),
    whole,
    total: products.length,
    departments,
    names: Object.fromEntries(categories.map((c) => [c.slug, c.name])),
    above,
    counts: Object.fromEntries(
      [...inside].map(([slug, list]) => [slug, list.length]),
    ),
    families: FAMILIES.map((f) => f.key).filter((key) => colours.has(key)),
    prices: priceSteps(rows.map((r) => r.offer.low)),
  };
}
