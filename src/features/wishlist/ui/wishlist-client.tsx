// src/features/wishlist/ui/wishlist-client.tsx
"use client";

import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Breadcrumb } from "@/shared/seo/breadcrumb";
import { ProductCard } from "@/features/Products/ui/ProductCard/product-card";
import { useWishlistController } from "@/features/wishlist/hooks/use-wishlist-controller";
import { useThemeComponents } from "@/themes/theme-client-context";
import { useThemeContainer } from "@/themes/use-theme-container";
import { useThemeKey } from "@/themes/use-theme-key";

/** The active theme's own saved list, or the one the themes share. */
export function WishlistClient() {
  const Own = useThemeComponents()?.WishlistClient;
  return Own ? <Own /> : <SharedWishlist />;
}

function SharedWishlist() {
  const container = useThemeContainer();
  // lsahome's cards are made to sit two across on a phone.
  const grid =
    useThemeKey() === "lsahome"
      ? "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-12"
      : "grid gap-6 md:grid-cols-3";
  const { items, isAuthed, isEmpty } = useWishlistController();

  return (
    <section className={`${container} py-8 md:py-12`}>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Wishlist", href: "/wishlist" },
        ]}
      />

      <div className="flex flex-col gap-3 mb-8 md:flex-row md:items-center md:justify-between md:gap-6 md:mb-12">
        <h1 className="text-2xl md:text-4xl font-semibold">Wishlist</h1>

        {!isAuthed ? (
          <p className="text-sm md:text-base md:text-right">
            <Link href="/login" className="cursor-pointer underline">
              Sign in
            </Link>{" "}
            to view your wishlist across all your devices or{" "}
            <Link href="/register" className="cursor-pointer underline">
              Create an account.
            </Link>
          </p>
        ) : (
          <Link
            href="/account"
            className="text-sm md:text-base underline cursor-pointer"
          >
            View Account
          </Link>
        )}
      </div>

      {!isEmpty && (
        <div className={grid}>
          {items.map((item) => (
            <ProductCard
              key={item.id}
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
          ))}
        </div>
      )}

      {isEmpty && (
        <div className="flex justify-center items-center flex-col mt-24 text-center">
          <h3 className="text-3xl md:text-5xl font-semibold my-2">
            Don&apos;t sleep on your favorites
          </h3>
          <p className="max-w-md text-sm md:text-base text-muted-foreground mb-4">
            Shop your favorite sheets, robes, and more. Your body will thank
            you.
          </p>
          <Button asChild>
            <Link href="/collections/latest">Shop Latest Collections</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
