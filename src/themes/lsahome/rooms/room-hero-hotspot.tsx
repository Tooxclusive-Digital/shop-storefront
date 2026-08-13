"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import type { Product as WooProduct } from "@/features/Products/types/products";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import type { RoomHero } from "./data/room-pages.types";

type ResolvedHotspot = {
  id: string;
  categorySlug: string;
  xPercent: number;
  yPercent: number;
  product?: WooProduct;
};

const HIDE_DELAY_MS = 300;

/**
 * "Shop the look" hero — a lifestyle photo with dots pinned to individual
 * products in the scene. The dot itself only triggers the hover preview
 * (not a link) so hovering it doesn't immediately navigate away — the
 * preview card's image is the actual click target, taking the user to
 * the product page. The preview lingers briefly after the cursor leaves
 * (HIDE_DELAY_MS) instead of vanishing instantly, so a small overshoot
 * off the dot doesn't feel twitchy, but still clears once the user is
 * genuinely done hovering.
 */
export function RoomHeroHotspot({
  hero,
  hotspots,
}: {
  hero: RoomHero;
  hotspots: ResolvedHotspot[];
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formatPrice = usePriceDisplay();

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const show = (id: string) => {
    clearHideTimer();
    setActiveId(id);
  };

  const scheduleHide = () => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setActiveId(null);
    }, HIDE_DELAY_MS);
  };

  return (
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
          formatPrice(product.price_html) ?? formatPrice(product.regular_price);
        const flipUp = h.yPercent > 60;
        const flipLeft = h.xPercent > 65;
        const isActive = activeId === h.id;
        const href = product.slug ? `/products/${product.slug}` : "#";

        return (
          <div
            key={h.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${isActive ? "z-50" : ""}`}
            style={{ left: `${h.xPercent}%`, top: `${h.yPercent}%` }}
            onMouseEnter={() => show(h.id)}
            onMouseLeave={scheduleHide}
            onFocus={() => show(h.id)}
            onBlur={scheduleHide}
          >
            <button
              type="button"
              aria-label={`Preview ${product.name}`}
              className="relative block"
            >
              <span className="absolute inset-0 -m-2 rounded-full bg-white/40 animate-ping" />
              <span
                className={`relative flex h-8 w-8 items-center justify-center rounded-full bg-white text-foreground shadow-lg transition-transform ${isActive ? "scale-110" : ""}`}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>

            {/* Hover preview — image + name + price. The image itself is
                the click target (navigates to the product page); the dot
                above only toggles this preview so hovering it doesn't
                immediately navigate away. Lingers for HIDE_DELAY_MS after
                mouseleave/blur instead of vanishing instantly. Flips
                above/left near the hero's edges so it never renders
                off-screen. */}
            {isActive && (
              <div
                className={`absolute z-50 w-32 overflow-hidden border bg-background shadow-xl ${
                  flipUp ? "bottom-full mb-2" : "top-full mt-2"
                } ${flipLeft ? "right-0" : "left-1/2 -translate-x-1/2"}`}
              >
                <Link
                  href={href}
                  aria-label={`Shop ${product.name}`}
                  className="relative block aspect-square w-full bg-muted"
                >
                  <Image
                    src={product.images?.[0]?.src ?? ""}
                    alt={product.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </Link>
                <div className="pointer-events-none p-2">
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
            )}
          </div>
        );
      })}
    </section>
  );
}
