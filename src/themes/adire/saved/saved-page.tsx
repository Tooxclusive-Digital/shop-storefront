"use client";

import Link from "next/link";
import { useWishlistController } from "@/features/wishlist/hooks/use-wishlist-controller";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { container, solidButton, textLink } from "../lib/styles";
import { ProductCard } from "../product/product-card";

/** What the shopper saved with a heart. */
export function SavedPage() {
  const hydrated = useHydrated();
  const { items, isAuthed, isEmpty } = useWishlistController();
  // The list is only known in the browser.
  if (!hydrated) return <div className="min-h-[60svh]" />;

  return (
    <div
      className={`${container} pt-7 pb-16 text-[16px] lg:pt-12 lg:pb-28 lg:text-[17px]`}
    >
      <h1 className="font-heading text-[34px] leading-[1.1] font-normal tracking-[-0.015em] lg:text-[46px]">
        {isEmpty
          ? "Saved"
          : `Saved, ${items.length} ${items.length === 1 ? "item" : "items"}`}
      </h1>
      {isEmpty ? (
        <>
          <p className="mt-3 max-w-[60ch]">
            Nothing yet. Press the heart on anything you like and it will be
            here when you come back.
          </p>
          <Link href="/shop" className={`${solidButton} mt-6 max-lg:w-full`}>
            See everything in the shop
          </Link>
        </>
      ) : null}
      {!isAuthed ? (
        <p className="mt-3 text-muted-foreground">
          <Link href="/login" className={`${textLink} text-foreground`}>
            Sign in
          </Link>{" "}
          to see the same list on your other devices.
        </p>
      ) : null}
      {isEmpty ? null : (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:mt-9 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
          {items.map((item) => (
            <li key={item.id}>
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
