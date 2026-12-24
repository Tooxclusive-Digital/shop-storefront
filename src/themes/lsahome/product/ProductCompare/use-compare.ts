"use client";

import {
  useQueries,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { Product } from "@/features/Products/types/products";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  MAX_COMPARED,
  addCompare,
  removeCompare,
  selectCompareItems,
} from "@/store/compareSlice";
import { useStore } from "react-redux";
import type { RootState } from "@/store/store";
import {
  kindOf,
  manyOf,
  type CategoryPlaces,
  type ProductKind,
} from "../facts/kind";

/** The whole product as it is now: price, stock and every word of it. */
const productQuery = (slug: string) => ({
  queryKey: ["product", "full", slug],
  staleTime: 60_000,
  queryFn: async (): Promise<Product | null> => {
    const res = await storefrontAxios.get(
      `/api/catalog/products/storefront/${encodeURIComponent(slug)}`,
    );
    return res.data?.data ?? res.data ?? null;
  },
});

export function useFullProducts(slugs: string[], enabled = true) {
  return useQueries({
    queries: slugs.map((slug) => ({ ...productQuery(slug), enabled })),
  });
}

/** Where every category sits. Asked for once, and only when a card is
 *  compared: a card's own categories are only names. */
const placesQuery = {
  queryKey: ["categories", "places"],
  staleTime: Infinity,
  queryFn: async (): Promise<CategoryPlaces> => {
    const res = await storefrontAxios.get("/api/catalog/categories-storefront");
    const all: {
      id: string;
      slug: string;
      parentId: string | null;
      hasChildren?: boolean;
    }[] = res.data?.data ?? res.data ?? [];
    return Object.fromEntries(
      all.map((c) => [
        String(c.id),
        { parentId: c.parentId, slug: c.slug, isHub: !!c.hasChildren },
      ]),
    );
  },
};

type Categories = Product["categories"];

/** What compare needs to know of a product, from a card or its page. */
export type Comparable = {
  id: number | string;
  slug?: string;
  name: string;
  image?: string | null;
  categories?: Categories | null;
};

async function findKind(
  client: QueryClient,
  item: Comparable,
): Promise<ProductKind | null> {
  let categories = item.categories;
  if (!categories) {
    // A recently viewed card only kept the name and the photo.
    categories = (await client.fetchQuery(productQuery(item.slug!)))
      ?.categories;
  }
  return kindOf(
    { categories },
    knowsPlaces(categories) ? undefined : await client.fetchQuery(placesQuery),
  );
}

const knowsPlaces = (categories?: Categories | null) =>
  !categories?.length || categories.some((c) => c.parentId !== undefined);

/**
 * The Compare button, wherever it stands. Baskets are kept with baskets
 * and towels with towels, up to four of each, so ticking a towel never
 * throws out the baskets picked before it.
 */
export function useCompareToggle(item: Comparable) {
  const dispatch = useAppDispatch();
  const client = useQueryClient();
  const store = useStore<RootState>();
  const items = useAppSelector(selectCompareItems);
  // The list comes from localStorage, which the server can't see.
  const hydrated = useHydrated();
  const { slug } = item;
  const own = items.find((i) => i.slug === slug);
  const compared = hydrated && !!own;

  const toggle = async () => {
    if (!slug) return;
    if (selectCompareItems(store.getState()).some((i) => i.slug === slug)) {
      dispatch(removeCompare({ slug }));
      return;
    }
    let kind: ProductKind | null;
    try {
      kind = await findKind(client, item);
    } catch {
      toast.error("That didn’t work. Check your connection and try again.");
      return;
    }
    if (!kind) {
      toast.info("There is nothing like this one to compare it with yet.");
      return;
    }
    const alike = selectCompareItems(store.getState()).filter(
      (i) => i.kind.id === kind.id,
    );
    if (alike.length >= MAX_COMPARED) {
      toast.info(
        `You can compare four ${manyOf(kind)} at a time. Take one out first.`,
      );
      return;
    }
    dispatch(
      addCompare({
        id: item.id,
        slug,
        name: item.name,
        image: item.image ?? null,
        kind,
      }),
    );
  };

  /** Ask for the categories as the pointer arrives, before the click. */
  const prepare = () => {
    if (!compared && item.categories && !knowsPlaces(item.categories)) {
      void client.prefetchQuery(placesQuery);
    }
  };

  return {
    compared,
    /** How many of the same kind are waiting, this one among them. */
    alike: own ? items.filter((i) => i.kind.id === own.kind.id).length : 0,
    toggle,
    prepare,
  };
}
