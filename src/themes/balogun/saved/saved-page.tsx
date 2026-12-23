"use client";

import Link from "next/link";
import { useWishlistController } from "@/features/wishlist/hooks/use-wishlist-controller";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { container, heading, solidButton, textLink } from "../lib/styles";
import { ProductCard } from "../product/product-card";

/** What the shopper saved with a heart. */
export function SavedPage() {
  const hydrated = useHydrated();
  const { items, isAuthed, isEmpty } = useWishlistController();
  // The list is only known in the browser.
  if (!hydrated) return <div className="min-h-[60svh]" />;

  return (
    <div
      className={`${container} pt-4 pb-6 text-[15px] leading-[1.45] text-foreground lg:pt-7 lg:pb-14`}
    >
      <div className="flex items-baseline justify-between gap-4 lg:justify-start">
        <h1
          className={`${heading} text-[32px] leading-none tracking-[-0.02em] lg:text-[46px]`}
        >
          Saved
        </h1>
        {isEmpty ? null : (
          <p className="text-muted-foreground lg:text-[16px]">
            {items.length} {items.length === 1 ? "product" : "products"}
          </p>
        )}
      </div>
      {isEmpty ? (
        <>
          <p className="mt-2 max-w-[60ch] text-[16px]">
            Nothing yet. Press the heart on anything you like and it will be
            here when you come back.
          </p>
          <Link href="/shop" className={`${solidButton} mt-5 max-md:w-full`}>
            See all products
          </Link>
        </>
      ) : null}
      {isAuthed ? null : (
        <p className="mt-2 text-[16px]">
          <Link href="/login" className={textLink}>
            Sign in
          </Link>{" "}
          to see the same list on your other devices.
        </p>
      )}
      {isEmpty ? null : (
        <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-[22px] sm:grid-cols-3 md:grid-cols-4 lg:mt-7 lg:grid-cols-5 lg:gap-x-[18px] lg:gap-y-7 xl:grid-cols-6">
          {items.map((item) => (
            <li key={item.id} className="min-w-0">
              <ProductCard
                id={item.id}
                name={item.name}
                slug={item.slug}
                permalink={item.slug ? `/products/${item.slug}` : undefined}
                imageSrc={item.image}
                regularPrice={item.regularPrice ?? undefined}
                salePrice={item.salePrice ?? undefined}
                onSale={item.onSale ?? false}
                priceHtml={item.priceHtml ?? undefined}
                averageRating={item.rating ?? 0}
                ratingCount={item.reviews ?? 0}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
