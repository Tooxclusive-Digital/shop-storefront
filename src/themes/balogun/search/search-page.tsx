"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import type { Product } from "@/features/Products/types/products";
import { useProductList } from "../../adire/category/use-product-list";
import { CategoryPhotos } from "../category/category-photos";
import { ProductList } from "../category/product-list";
import { container, heading, outlineButton, textLink } from "../lib/styles";

const NONE: Product[] = [];

/** What a search found, in one category or the whole shop. */
export function SearchPage({
  categories = [],
}: {
  categories?: StorefrontCategory[];
}) {
  const params = useSearchParams();
  const words = (params.get("q") ?? "").trim();
  const category = categories.find((c) => c.slug === params.get("in"));

  if (!words)
    return (
      <div className={`${container} pt-4 pb-6 lg:pt-7 lg:pb-14`}>
        <h1
          className={`${heading} text-[32px] leading-none tracking-[-0.02em] lg:text-[46px]`}
        >
          What are you looking for?
        </h1>
        <p className="mt-2 mb-6 text-[16px]">
          Type it in the search at the top, or start from a category.
        </p>
        <CategoryPhotos categories={categories} />
      </div>
    );

  return (
    <Results
      key={`${category?.slug ?? ""}|${words}`}
      words={words}
      category={category}
      categories={categories}
    />
  );
}

function Results({
  words,
  category,
  categories,
}: {
  words: string;
  category?: StorefrontCategory;
  categories: StorefrontCategory[];
}) {
  const list = useProductList({
    slug: category?.slug ?? null,
    first: NONE,
    categories,
    search: words,
  });
  const everywhere = `/search?${new URLSearchParams({ q: words })}`;

  return (
    <ProductList
      list={list}
      name={words}
      description={
        category ? (
          <p>
            In {category.name}.{" "}
            <Link href={everywhere} className={textLink}>
              Look in the whole shop
            </Link>
          </p>
        ) : null
      }
      inside={false}
      empty={
        <div className="pt-6 lg:pt-0">
          <p className="mb-5 max-w-[60ch] text-[16px]">
            We found nothing for {words}
            {category ? ` in ${category.name}` : ""}. Check the spelling, use
            fewer words, or start from a category.
          </p>
          {category ? (
            <Link href={everywhere} className={`${outlineButton} mb-7`}>
              Look in the whole shop
            </Link>
          ) : null}
          <CategoryPhotos categories={categories} />
        </div>
      }
    />
  );
}
