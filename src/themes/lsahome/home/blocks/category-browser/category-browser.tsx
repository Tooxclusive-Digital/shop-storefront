"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CategoryBrowserSectionV1 } from "@/config/types/pages/Home/home-sections.types";

export function CategoryBrowserSection({
  config,
}: {
  config: CategoryBrowserSectionV1;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 6;
  const gridColsClass =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-2 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6";
  const imageSizes =
    columns === 3
      ? "(min-width: 768px) 24vw, 50vw"
      : "(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw";
  const aspectRatioClassName =
    config.layout?.aspectRatioClassName ?? "aspect-[3/4]";
  const paddingClassName = config.layout?.paddingClassName ?? "py-14 md:py-20";
  const scrollableOnMobile = config.layout?.scrollableOnMobile ?? false;

  const scrollByTile = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const tileWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 16
      : el.clientWidth / 2;
    el.scrollBy({
      left: direction === "left" ? -tileWidth : tileWidth,
      behavior: "smooth",
    });
  };

  return (
    <section className={`w-full bg-background ${paddingClassName}`}>
      <div className="mx-auto w-[95%] max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            {config.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
                {config.eyebrow}
              </p>
            ) : null}
            {config.title ? (
              <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground">
                {config.title}
              </h2>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            {config.ctaHref ? (
              <Link
                href={config.ctaHref}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {config.ctaLabel ?? "Explore All"}
              </Link>
            ) : null}

            {scrollableOnMobile ? (
              <div className="flex items-center gap-2 md:hidden">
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

        {scrollableOnMobile ? (
          <div
            ref={scrollerRef}
            className={`flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:gap-6 md:overflow-visible ${gridColsClass}`}
          >
            {config.items.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`group relative block ${aspectRatioClassName} w-[calc(50%-0.5rem)] shrink-0 snap-start overflow-hidden rounded-xl md:w-auto md:shrink`}
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt ?? item.name}
                  fill
                  sizes={imageSizes}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/35" />
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 text-center">
                  <p className="text-white font-semibold">{item.name}</p>
                  <span className="mt-1 text-xs text-white/0 transition-colors group-hover:text-white/90">
                    Shop Now
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className={`grid gap-4 md:gap-6 ${gridColsClass}`}>
            {config.items.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`group relative block ${aspectRatioClassName} overflow-hidden rounded-xl`}
              >
                <Image
                  src={item.image.src}
                  alt={item.image.alt ?? item.name}
                  fill
                  sizes={imageSizes}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/35" />
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 text-center">
                  <p className="text-white font-semibold">{item.name}</p>
                  <span className="mt-1 text-xs text-white/0 transition-colors group-hover:text-white/90">
                    Shop Now
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
