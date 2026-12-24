"use client";

import { useEffect, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { Product } from "@/features/Products/types/products";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";
import { CATEGORY_PAGE_SIZE } from "@/themes/category-pages";

/** The products in an answer, however it wraps them. */
export const itemsOf = (body: unknown): Product[] => {
  const b = body as { data?: unknown; products?: unknown } | undefined;
  if (Array.isArray(b)) return b as Product[];
  if (Array.isArray(b?.products)) return b.products as Product[];
  return b?.data ? itemsOf(b.data) : [];
};

/**
 * All of a category's products, or the whole shop's when there is no
 * category. The page arrives with the first of them;
 * the rest follow as the shopper nears the end, or at once when `all` is
 * needed, since a filter over half the products would hide the others.
 */
export function useCategoryProducts(
  slug: string | null,
  first: Product[],
  all: boolean,
  /** How many the page asked for; fewer means there are no more. */
  firstSize = CATEGORY_PAGE_SIZE,
  /** Only what matches these words. The page arrives with none of it. */
  search?: string,
) {
  const more = search !== undefined || first.length >= firstSize;
  const { data, hasNextPage, isFetching, isError, fetchNextPage } =
    useInfiniteQuery({
      queryKey: [
        "category-products",
        slug,
        search,
        first.length,
        first.at(-1)?.id,
      ],
      initialPageParam: first.length,
      queryFn: async ({ pageParam }): Promise<Product[]> => {
        const res = await storefrontAxios.get(
          slug === null
            ? "/api/catalog/products/storefront"
            : `/api/catalog/products/storefront/collections/${encodeURIComponent(slug)}`,
          {
            params: {
              limit: CATEGORY_PAGE_SIZE,
              offset: pageParam,
              ...(search ? { search } : {}),
              ...(slug === null || search ? {} : { order: "category" }),
            },
            headers: { ...(await getStoreHostHeader()) },
          },
        );
        return itemsOf(res.data);
      },
      getNextPageParam: (last, pages) =>
        last.length < CATEGORY_PAGE_SIZE
          ? undefined
          : first.length + pages.length * CATEGORY_PAGE_SIZE,
      // Nothing is asked for until fetchNextPage.
      enabled: false,
      staleTime: 5 * 60 * 1000,
    });

  const hasMore = more && (data ? hasNextPage : true);

  useEffect(() => {
    if (all && hasMore && !isFetching && !isError) fetchNextPage();
  }, [all, hasMore, isFetching, isError, fetchNextPage]);

  const products = useMemo(() => {
    const seen = new Set<string>();
    return [...first, ...(data?.pages.flat() ?? [])].filter((p) => {
      const id = String(p.id);
      return seen.has(id) ? false : seen.add(id);
    });
  }, [first, data]);

  return {
    products,
    hasMore,
    loading: isFetching,
    failed: isError && !isFetching,
    loadMore: fetchNextPage,
  };
}
