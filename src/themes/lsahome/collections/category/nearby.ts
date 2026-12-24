import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";

export type Tile = {
  href: string;
  name: string;
  image: string;
  /** Shown whole on white, not filling the tile. */
  cutOut: boolean;
};

/** For the categories that often have no picture of their own. */
const PICTURES: Record<string, string> = {
  "bed-linen": "/images/lsahome/bed/tile-bed-linen.webp",
  "bedding-basics": "/images/lsahome/bed/cut-duvet.webp",
  duvets: "/images/lsahome/bed/cut-duvet.webp",
  pillows: "/images/lsahome/bed/cut-pillows.webp",
  "mattress-toppers-protectors": "/images/lsahome/bed/cut-protector.webp",
};

const hrefOf = (c: StorefrontCategory) =>
  getCategoryHref({
    slug: c.slug,
    parentId: c.parentId ?? null,
    isHub: c.hasChildren,
  });

/** The categories above one, from the top of the shop down. */
function above(categories: StorefrontCategory[], slug: string) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const trail: StorefrontCategory[] = [];
  let at = categories.find((c) => c.slug === slug);
  while (at?.parentId) {
    at = byId.get(at.parentId);
    if (!at || trail.includes(at)) break;
    trail.unshift(at);
  }
  return trail;
}

export const crumbsOf = (categories: StorefrontCategory[], slug: string) =>
  above(categories, slug).map((c) => ({ label: c.name, href: hrefOf(c) }));

/**
 * Up to four other categories to go on to, the nearest first: those beside
 * this one, then the rest under the same top category. One that holds
 * others is passed over for what is in it, and only comes in to make up
 * the number.
 */
export function nearby(categories: StorefrontCategory[], slug: string) {
  const own = categories.find((c) => c.slug === slug);
  const trail = above(categories, slug);
  const root = trail[0];
  if (!own || !root) return null;

  const under = (id: string): StorefrontCategory[] =>
    categories
      .filter((c) => c.parentId === id)
      .flatMap((c) => [c, ...under(c.id)]);
  const near = [...trail]
    .reverse()
    .flatMap((c) => under(c.id))
    .filter(
      (c, i, all) =>
        c !== own &&
        c.parentId !== own.id &&
        !trail.includes(c) &&
        c.productCount !== 0 &&
        all.indexOf(c) === i,
    );

  const tiles: Tile[] = [];
  const used = new Set<string>();
  // A category with the same picture as the one above it is the same shelf,
  // so the one above stands for both.
  const twin = (c: StorefrontCategory) =>
    !!c.imageUrl &&
    categories.find((p) => p.id === c.parentId)?.imageUrl === c.imageUrl;
  const last = (c: StorefrontCategory) =>
    !twin(c) &&
    (!c.hasChildren || categories.some((k) => k.parentId === c.id && twin(k)));
  for (const c of [...near.filter(last), ...near.filter((c) => !last(c))]) {
    const cutOut = PICTURES[c.slug];
    const image = cutOut ?? c.imageUrl;
    if (!image || used.has(image) || tiles.length === 4) continue;
    used.add(image);
    tiles.push({ href: hrefOf(c), name: c.name, image, cutOut: !!cutOut });
  }
  return tiles.length > 1 ? { name: root.name, tiles } : null;
}
