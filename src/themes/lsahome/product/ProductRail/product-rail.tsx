"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Product as WooProduct } from "@/features/Products/types/products";
import { createStableKey } from "@/shared/utils/unique-key";
import { isProductInStock } from "@/shared/utils/product-stock";
import { ScrollReveal } from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";
import { ProductCardSwitch } from "../ProductCard/product-card-switch";

export type ProductRailFilter = { label: string; slug: string };

interface ProductRailProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  products: WooProduct[];
  sectionClassName?: string;
  /** Category pills shown above the rail — "All" is added automatically.
   * Omit to render without the filter row. */
  filters?: ProductRailFilter[];
  /** Shows "N items" next to the title — used on collection/hub pages
   * where each group's count matters (e.g. the pill row above shows the
   * same count). Defaults to products.length when title is set. */
  showItemCount?: boolean;
  /** "rail" (default): horizontal scroll on desktop, 2-col grid on
   * mobile. "wrap": a flat responsive grid at all sizes, no scroll —
   * used on collection listing pages alongside a filters sidebar. */
  layout?: "rail" | "wrap";
  /** Overrides each card's image aspect ratio — default "aspect-[4/5]".
   * Pass "aspect-[16/9]" to match Shop by Room's tiles. */
  imageAspectClassName?: string;
  /** Desktop cards visible per row in "rail" layout — default 4. Mobile
   * stays ~2 regardless. */
  cardsPerRow?: 3 | 4;
}

function productCategorySlug(product: WooProduct): string | undefined {
  return product.categories?.[0]?.slug;
}

/** lsahome's own product rail — horizontal scroll on desktop, 2-col grid
 * on mobile, with optional category filter pills above it. No shared
 * markup with modave's ProductRail. */
export function ProductRail({
  title,
  subtitle,
  eyebrow,
  products,
  sectionClassName = "w-[95%] mx-auto max-w-[88rem] py-14 md:py-20",
  filters,
  showItemCount,
  layout = "rail",
  imageAspectClassName,
  cardsPerRow = 4,
}: ProductRailProps) {
  const isWrap = layout === "wrap";
  const desktopCardWidthClassName =
    cardsPerRow === 3
      ? "md:w-[calc((100%-3rem)/3)]"
      : "md:w-[calc((100%-4.5rem)/4)]";
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((p) => productCategorySlug(p) === activeFilter);
  }, [products, activeFilter]);

  const checkScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 0);
    setCanScrollRight(
      track.scrollLeft < track.scrollWidth - track.clientWidth - 1,
    );
  };

  useEffect(() => {
    checkScroll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredProducts]);

  if (!products?.length) return null;

  const scrollByAmount = (dir: "left" | "right") => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>(":scope > div");
    if (!firstCard) return;
    const gap = parseFloat(getComputedStyle(track).gap || "0");
    const step = firstCard.getBoundingClientRect().width + gap;
    track.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
    setTimeout(checkScroll, 350);
  };

  return (
    <section className={sectionClassName}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          {eyebrow ? (
            <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <div className="flex items-baseline gap-3">
              <TextReveal
                as="h2"
                // Smaller where an item count is shown, which only the
                // collections hub does: there these are subheadings
                // under the page's own h1 (text-3xl md:text-4xl), and
                // the rail default of md:text-5xl made every category
                // shout louder than the page title. Elsewhere — the
                // homepage rails, Complete the Look — the rail IS the
                // section heading, so the larger size stands.
                //
                // Keep it clear of the product card titles below
                // (text-lg md:text-xl): at text-lg the section heading
                // reads as just another card name.
                className={`font-heading font-semibold text-foreground ${
                  showItemCount ? "text-xl md:text-3xl" : "text-2xl md:text-5xl"
                }`}
              >
                {title}
              </TextReveal>
              {showItemCount ? (
                <span className="text-xs text-muted-foreground">
                  {products.length} {products.length === 1 ? "item" : "items"}
                </span>
              ) : null}
            </div>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {!isWrap && filteredProducts.length > 2 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              disabled={!canScrollLeft}
              aria-label={`Previous in ${title}`}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 md:h-11 md:w-11 ${
                canScrollLeft
                  ? "cursor-pointer border-foreground/30 text-foreground hover:bg-muted"
                  : "cursor-not-allowed border-muted text-muted-foreground/50"
              }`}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              disabled={!canScrollRight}
              aria-label={`Next in ${title}`}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 md:h-11 md:w-11 ${
                canScrollRight
                  ? "cursor-pointer border-foreground/30 text-foreground hover:bg-muted"
                  : "cursor-not-allowed border-muted text-muted-foreground/50"
              }`}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {filters?.length ? (
        <div
          style={{ scrollbarWidth: "none" }}
          className="mb-8 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible"
        >
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              activeFilter === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/70"
            }`}
          >
            All
          </button>
          {filters.map((f) => (
            <button
              key={f.slug}
              type="button"
              onClick={() => setActiveFilter(f.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                activeFilter === f.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      ) : null}

      {isWrap ? (
        /* Wrap: flat responsive grid, no scroll — used on collection
           pages.

           The 4th column from xl only when cardsPerRow allows it: a
           collection WITH filters gives the grid ~1460px beside a 260px
           sidebar, so three cards are ~430px; WITHOUT filters the same
           three share the full ~1730px and balloon to ~600px each. The
           filtered page passes cardsPerRow={3} and keeps three; the
           unfiltered one takes the default 4 and fills the extra width
           with another card rather than stretching the ones it has.
           listing pages alongside a filters sidebar. */
        <div
          className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-6 md:gap-y-12 ${
            cardsPerRow === 4 ? "xl:grid-cols-4" : ""
          }`}
        >
          {filteredProducts.map((product, index) => (
            <ScrollReveal
              key={createStableKey("product", product.id, "wrap", index)}
              // Per-card rather than one RevealGroup: a collection grid can
              // hold 30+ products, and a single orchestrator would reveal
              // them all when the grid's top enters view — the bottom rows
              // would animate off-screen and be static by the time you
              // reached them. Each card waits for its own scroll position.
              //
              // The delay is keyed to the column so a row lights up left to
              // right, and is capped by the modulo so a card in row 10
              // never waits longer than one row's worth.
              delay={(index % 3) * 0.07}
              distance={18}
              duration={0.55}
            >
              <ProductCardSwitch
                id={product.id}
                name={product.name}
                slug={product.slug}
                permalink={product.permalink}
                imageSrc={product.images?.[0]?.src}
                hoverImageSrc={product.images?.[1]?.src}
                priceHtml={product.price_html}
                averageRating={Number(product.average_rating ?? 0)}
                ratingCount={product.rating_count ?? 0}
                badgeLabel={product.tags?.[0]?.name}
                categoryLabel={product.categories?.[0]?.name}
                quickViewProduct={product}
                regularPrice={product.regular_price}
                salePrice={product.sale_price}
                onSale={product.on_sale}
                inStock={isProductInStock(product)}
                imageAspectClassName={imageAspectClassName}
              />
            </ScrollReveal>
          ))}
        </div>
      ) : (
        <>
          {/* Horizontal scroll rail at every breakpoint — ~2 cards visible
              on mobile, 4 on desktop — so a long product list never pushes
              the page height out. */}
          <div className="relative">
            <div
              ref={trackRef}
              onScroll={checkScroll}
              style={{ scrollbarWidth: "none" }}
              className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:gap-6"
            >
              {filteredProducts.map((product, idx) => (
                <div
                  key={createStableKey("product", product?.id ?? "noid", idx)}
                  className={`w-[calc(50%-0.5rem)] shrink-0 snap-start ${desktopCardWidthClassName}`}
                >
                  <ProductCardSwitch
                    id={product.id}
                    name={product.name}
                    slug={product.slug}
                    permalink={product.permalink}
                    imageSrc={product.images?.[0]?.src}
                    hoverImageSrc={product.images?.[1]?.src}
                    priceHtml={product.price_html}
                    averageRating={Number(product.average_rating ?? 0)}
                    ratingCount={product.rating_count ?? 0}
                    badgeLabel={product.tags?.[0]?.name}
                    categoryLabel={product.categories?.[0]?.name}
                    quickViewProduct={product}
                    regularPrice={product.regular_price}
                    salePrice={product.sale_price}
                    onSale={product.on_sale}
                    inStock={isProductInStock(product)}
                    imageAspectClassName={imageAspectClassName}
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
