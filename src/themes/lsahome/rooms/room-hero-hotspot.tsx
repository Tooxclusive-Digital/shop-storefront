"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import type { Product as WooProduct } from "@/features/Products/types/products";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { QuickViewDialog } from "@/themes/lsahome/product/ProductQuickView/quick-view-modal";
import type { RoomHero } from "./data/room-pages.types";

type ResolvedHotspot = {
  id: string;
  categorySlug: string;
  xPercent: number;
  yPercent: number;
  product?: WooProduct;
};

/**
 * "Shop the look" hero — a lifestyle photo with clickable dots pinned to
 * individual products in the scene. No prior art in this codebase; mirrors
 * ProductCard's own local quick-view state pattern rather than inventing
 * new imperative plumbing, since hotspot products are already fully
 * resolved server-side by the time this renders.
 */
export function RoomHeroHotspot({
  hero,
  hotspots,
}: {
  hero: RoomHero;
  hotspots: ResolvedHotspot[];
}) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<WooProduct | null>(null);
  const formatPrice = usePriceDisplay();

  const handleHotspotClick = (product: WooProduct) => {
    setActiveProduct(product);
    setQuickViewOpen(true);
  };

  return (
    <>
      <section className="relative w-full h-80 md:h-150">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {hotspots.map((h) => {
          if (!h.product) return null;
          const product = h.product;
          const priceLabel =
            formatPrice(product.price_html) ??
            formatPrice(product.regular_price);
          const flipUp = h.yPercent > 60;
          const flipLeft = h.xPercent > 65;

          return (
            <div
              key={h.id}
              className="group absolute -translate-x-1/2 -translate-y-1/2 hover:z-50 focus-within:z-50"
              style={{ left: `${h.xPercent}%`, top: `${h.yPercent}%` }}
            >
              <button
                type="button"
                onClick={() => handleHotspotClick(product)}
                aria-label={`Shop ${product.name}`}
                className="relative block"
              >
                <span className="absolute inset-0 -m-2 rounded-full bg-white/40 animate-ping" />
                <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white text-foreground shadow-lg transition-transform group-hover:scale-110">
                  <Plus className="h-4 w-4" />
                </span>
              </button>

              {/* Hover preview — image + name + price, revealed on hover
                  (and keyboard focus). Flips above/left near the hero's
                  edges so it never renders off-screen. */}
              <div
                className={`pointer-events-none absolute z-50 w-32 overflow-hidden border bg-background opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 ${
                  flipUp ? "bottom-full mb-2" : "top-full mt-2"
                } ${flipLeft ? "right-0" : "left-1/2 -translate-x-1/2"}`}
              >
                <div className="relative aspect-square w-full bg-muted">
                  <Image
                    src={product.images?.[0]?.src ?? ""}
                    alt={product.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
                <div className="p-2">
                  <p className="line-clamp-1 text-xs font-medium text-foreground">
                    {product.name}
                  </p>
                  {priceLabel ? (
                    <p className="mt-0.5 text-xs font-semibold text-foreground">
                      {priceLabel}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <QuickViewDialog
        open={quickViewOpen}
        product={activeProduct}
        onOpenChange={setQuickViewOpen}
      />
    </>
  );
}
