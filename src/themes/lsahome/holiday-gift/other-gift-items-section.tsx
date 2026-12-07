"use client";

import { ProductCard } from "@/themes/lsahome/product/ProductCard/product-card";

/** What a card needs of each item, picked out on the server (see
 * other-gift-items.ts) so the client gets a small, plain payload. */
export type OtherGiftItem = {
  key: string;
  id: string;
  slug: string;
  name: string;
  href: string;
  image: string;
  hoverImage: string | null;
  priceHtml: string | null;
  regularPrice: string | null;
  salePrice: string | null;
  onSale: boolean;
  inStock: boolean;
};

/**
 * "Other gift items" for lsahome's Holiday Gift page and each gift box's
 * page: the shop's own product cards under the same heading as the
 * page's box groups. Nothing when no item has a photo yet.
 */
export function OtherGiftItems({
  items,
  className = "",
}: {
  items: OtherGiftItem[];
  className?: string;
}) {
  if (!items.length) return null;

  return (
    <section aria-labelledby="other-gift-items" className={className}>
      <div className="border-b pb-3">
        <h2
          id="other-gift-items"
          className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
        >
          Other gift items
        </h2>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-8 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
        {items.map((item) => (
          <ProductCard
            key={item.key}
            id={item.id}
            name={item.name}
            slug={item.slug}
            href={item.href}
            imageSrc={item.image}
            hoverImageSrc={item.hoverImage}
            priceHtml={item.priceHtml}
            regularPrice={item.regularPrice ?? undefined}
            salePrice={item.salePrice ?? undefined}
            onSale={item.onSale}
            inStock={item.inStock}
          />
        ))}
      </div>
    </section>
  );
}
