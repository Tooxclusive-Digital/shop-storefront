"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";

export function CategoryBrowserSection({
  config,
}: {
  config: CategoryBrowserSectionV1;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 6;
  const tilesPerView = config.layout?.tilesPerView;
  const isRow = typeof tilesPerView === "number" && tilesPerView > 0;
  const gridColsClass =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-1 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6";
  const imageSizes = isRow
    ? `(min-width: 768px) ${Math.ceil(95 / tilesPerView)}vw, 45vw`
    : columns === 3
      ? "(min-width: 768px) 24vw, 100vw"
      : "(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw";
  const aspectRatioClassName =
    config.layout?.aspectRatioClassName ?? "aspect-[3/4]";
  const paddingClassName = config.layout?.paddingClassName ?? "py-14 md:py-20";
  // Defaults to the homepage's size, so overriding it for the compact
  // strip leaves the homepage untouched.
  const labelClassName = config.layout?.labelClassName ?? "text-lg md:text-xl";
  const headingClassName =
    config.layout?.headingClassName ?? "text-2xl md:text-5xl";
  const scrollableOnMobile = config.layout?.scrollableOnMobile ?? false;
  // Arrows show on phones for a mobile-only scroller, everywhere for a row.
  const showArrows = isRow || scrollableOnMobile;
  const arrowsClassName = isRow ? "flex" : "flex md:hidden";
  const labelUnderline = config.layout?.labelUnderline ?? false;
  // Tile width for the row: n tiles across, less the gaps between the
  // whole ones in view (gap-4 on phones, gap-6 from md).
  const rowStyle = isRow
    ? ({
        "--tile-w": `calc((100% - ${Math.ceil(tilesPerView) - 1} * 1.5rem) / ${tilesPerView})`,
        "--tile-w-sm": "calc((100% - 2 * 1rem) / 2.2)",
      } as CSSProperties)
    : undefined;
  const headerAlign = config.layout?.headerAlign ?? "left";
  const backgroundColor = config.layout?.backgroundColor;
  const maxWidthClassName = config.layout?.maxWidthClassName ?? "max-w-[88rem]";
  const tileBackgroundClassName =
    config.layout?.tileBackgroundClassName ?? "bg-muted";
  const cardStyle = config.layout?.cardStyle ?? "overlay";

  const renderTile = (
    item: CategoryBrowserSectionV1["items"][number],
    extraClassName: string,
  ) => {
    if (cardStyle === "detail") {
      return (
        <Link
          key={item.id}
          href={item.href}
          className={`group block overflow-hidden rounded-xl ${tileBackgroundClassName} ${extraClassName}`}
        >
          <div
            className={`relative w-full ${aspectRatioClassName} overflow-hidden`}
          >
            <Image
              src={item.image.src}
              alt={item.image.alt ?? item.name}
              fill
              sizes={imageSizes}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {item.badge ? (
              <>
                <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block rounded-full bg-secondary/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">
                    {item.badge}
                  </span>
                </div>
              </>
            ) : null}
          </div>
          <div className="bg-background p-4 md:p-5">
            <h3 className="mb-1.5 font-heading text-lg font-medium text-foreground md:text-xl">
              {item.name}
            </h3>
            {item.description ? (
              <p className="line-clamp-2 text-xs leading-relaxed text-primary md:text-sm">
                {item.description}
              </p>
            ) : null}
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              Explore
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </Link>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        className={`group relative block overflow-hidden rounded-xl ${tileBackgroundClassName} ${aspectRatioClassName} ${extraClassName}`}
      >
        <Image
          src={item.image.src}
          alt={item.image.alt ?? item.name}
          fill
          sizes={imageSizes}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Gradient rather than a flat bg-black/20: the label sits at
            the bottom, and a flat tint either left white text
            unreadable over a light photo or dulled the whole image to
            fix it. This darkens only where the text is. */}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent transition-opacity group-hover:from-black/70" />
        {/* pb-3 on mobile: a compact 21:9 tile is only ~76px tall
            there, and pb-6 left the label crowded against the edge.
            Restores to pb-6 from md, where even a compact tile has
            room. */}
        <div className="absolute inset-0 flex flex-col items-start justify-end pb-3 pl-3 text-left md:pb-6 md:pl-4">
          <p
            className={`font-heading text-white font-bold drop-shadow-sm ${labelClassName} ${
              labelUnderline
                ? "underline decoration-2 underline-offset-[6px]"
                : ""
            }`}
          >
            {item.name}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-white/0 transition-colors group-hover:text-white/90">
            Shop Now
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
    );
  };

  const scrollByTile = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 16;
    const tileWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + gap
      : el.clientWidth / 2;
    el.scrollBy({
      left: direction === "left" ? -tileWidth : tileWidth,
      behavior: "smooth",
    });
  };

  return (
    <section
      className={`w-full ${backgroundColor ? "" : "bg-background"} ${paddingClassName}`}
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <div className={`mx-auto w-[95%] ${maxWidthClassName}`}>
        {headerAlign === "center" ? (
          <div className="mx-auto mb-10 max-w-xl text-center md:mb-14">
            {config.eyebrow ? (
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                {config.eyebrow}
              </p>
            ) : null}
            {config.title ? (
              <TextReveal
                as="h2"
                className={`font-heading font-medium text-foreground ${headingClassName}`}
              >
                {config.title}
              </TextReveal>
            ) : null}
            {config.subtitle ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                {config.subtitle}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              {config.eyebrow ? (
                <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
                  {config.eyebrow}
                </p>
              ) : null}
              {config.title ? (
                <TextReveal
                  as="h2"
                  className="font-heading text-2xl md:text-5xl font-semibold text-foreground"
                >
                  {config.title}
                </TextReveal>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              {config.ctaHref ? (
                <Link
                  href={config.ctaHref}
                  className="group/cta inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                >
                  {config.ctaLabel ?? "Explore All"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
                </Link>
              ) : null}

              {showArrows ? (
                <div className={`${arrowsClassName} items-center gap-2`}>
                  <button
                    type="button"
                    aria-label="Scroll left"
                    onClick={() => scrollByTile("left")}
                    className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Scroll right"
                    onClick={() => scrollByTile("right")}
                    className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {headerAlign === "center" && showArrows ? (
          <div
            className={`${arrowsClassName} mb-6 items-center justify-center gap-2`}
          >
            <button
              type="button"
              aria-label="Scroll left"
              onClick={() => scrollByTile("left")}
              className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll right"
              onClick={() => scrollByTile("right")}
              className="flex h-9 w-9 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {isRow ? (
          <div
            ref={scrollerRef}
            style={rowStyle}
            className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-6"
          >
            {config.items.map((item) =>
              renderTile(
                item,
                "w-(--tile-w-sm) shrink-0 snap-start md:w-(--tile-w)",
              ),
            )}
          </div>
        ) : scrollableOnMobile ? (
          <div
            ref={scrollerRef}
            className={`flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:gap-6 md:overflow-visible ${gridColsClass}`}
          >
            {config.items.map((item) =>
              renderTile(
                item,
                "w-[calc(50%-0.5rem)] shrink-0 snap-start md:w-auto md:shrink",
              ),
            )}
          </div>
        ) : (
          <RevealGroup
            className={`grid gap-4 md:gap-6 ${gridColsClass}`}
            stagger={0.06}
          >
            {config.items.map((item) => (
              <RevealItem key={item.id}>{renderTile(item, "")}</RevealItem>
            ))}
          </RevealGroup>
        )}
      </div>
    </section>
  );
}
