"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product as WooProduct } from "@/features/Products/types/products";
import { createStableKey } from "@/shared/utils/unique-key";
import { isProductInStock } from "@/shared/utils/product-stock";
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
  sectionClassName = "w-[95%] mx-auto max-w-7xl py-14 md:py-20",
  filters,
  showItemCount,
  layout = "rail",
  imageAspectClassName,
}: ProductRailProps) {
  const isWrap = layout === "wrap";
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((p) => productCategorySlug(p) === activeFilter);
  }, [products, activeFilter]);

  if (!products?.length) return null;

  const scrollByAmount = (dir: "left" | "right") => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>(":scope > div");
    if (!firstCard) return;
    const gap = parseFloat(getComputedStyle(track).gap || "0");
    const step = firstCard.getBoundingClientRect().width + gap;
    track.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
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
              <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground">
                {title}
              </h2>
              {showItemCount ? (
                <span className="text-sm text-muted-foreground">
                  {products.length} {products.length === 1 ? "item" : "items"}
                </span>
              ) : null}
            </div>
          ) : null}
          {subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {filteredProducts.length > 2 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label={`Previous in ${title}`}
              className="flex h-10 w-10 items-center justify-center border text-foreground hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label={`Next in ${title}`}
              className="flex h-10 w-10 items-center justify-center border text-foreground hover:bg-muted"
            >
              <ChevronRight className="h-4 w-4" />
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
            className={`shrink-0 px-4 py-2 text-sm font-medium transition-colors ${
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
              className={`shrink-0 px-4 py-2 text-sm font-medium transition-colors ${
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
           listing pages alongside a filters sidebar. */
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCardSwitch
              key={createStableKey("product", product.id, "wrap", index)}
              id={product.id}
              name={product.name}
              slug={product.slug}
              permalink={product.permalink}
              imageSrc={product.images?.[0]?.src}
              priceHtml={product.price_html}
              averageRating={Number(product.average_rating ?? 0)}
              ratingCount={product.rating_count ?? 0}
              badgeLabel={product.tags?.[0]?.name}
              quickViewProduct={product}
              regularPrice={product.regular_price}
              salePrice={product.sale_price}
              onSale={product.on_sale}
              inStock={isProductInStock(product)}
              imageAspectClassName={imageAspectClassName}
            />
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
              style={{ scrollbarWidth: "none" }}
              className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:gap-6"
            >
              {filteredProducts.map((product, idx) => (
                <div
                  key={createStableKey("product", product?.id ?? "noid", idx)}
                  className="w-[calc(50%-0.5rem)] shrink-0 snap-start md:w-[calc((100%-4.5rem)/4)]"
                >
                  <ProductCardSwitch
                    id={product.id}
                    name={product.name}
                    slug={product.slug}
                    permalink={product.permalink}
                    imageSrc={product.images?.[0]?.src}
                    priceHtml={product.price_html}
                    averageRating={Number(product.average_rating ?? 0)}
                    ratingCount={product.rating_count ?? 0}
                    badgeLabel={product.tags?.[0]?.name}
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
