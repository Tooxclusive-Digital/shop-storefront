/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Maximize2, ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductGalleryProps } from "@/features/Products/types/products";
import { motion } from "framer-motion";
import { EASE } from "@/shared/animations/motion-tokens";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/tooltip";
import { ImageLightbox } from "./image-lightbox";

interface LsaHomeGalleryProps extends ProductGalleryProps {
  /** The currently-selected variant's own image, from any attribute
   * (color, size, etc) — swaps the active gallery image whenever the
   * matched variant has its own distinct photo. */
  activeVariantImage?: string | null;
}

/** lsahome's own product gallery — thumbnail strip beside a click-to-zoom
 * main image, no visual inheritance from modave's ProductGallery. The
 * "collect every image (product + per-variant)" logic below mirrors
 * modave's since it's genuinely reusable data-shaping, but is
 * reimplemented here rather than imported (that file also carries
 * modave's own layout-variant switch, which lsahome doesn't need). */
export function ProductGallery({ product, activeVariantImage }: LsaHomeGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lastVariantImageRef = useRef<string | null>(null);

  const galleryImages = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    const push = (src?: string | null) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push(src);
    };

    for (const img of product?.images ?? []) push(img?.src);

    for (const v of (product?.variations ?? []) as any[]) {
      push(v?.image?.src);
    }

    return out.length ? out : ["/placeholder.png"];
  }, [product]);

  useEffect(() => {
    setActiveIndex((i) => Math.max(0, Math.min(i, galleryImages.length - 1)));
  }, [galleryImages.length]);

  useLayoutEffect(() => {
    if (!activeVariantImage) return;
    if (lastVariantImageRef.current === activeVariantImage) return;
    lastVariantImageRef.current = activeVariantImage;

    const idx = galleryImages.indexOf(activeVariantImage);
    if (idx !== -1) setActiveIndex(idx);
  }, [activeVariantImage, galleryImages]);

  const safeIndex = Math.min(activeIndex, galleryImages.length - 1);

  const goPrev = () =>
    setActiveIndex((i) => (i === 0 ? galleryImages.length - 1 : i - 1));
  const goNext = () =>
    setActiveIndex((i) => (i === galleryImages.length - 1 ? 0 : i + 1));

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row">
        {galleryImages.length > 1 ? (
          <div
            style={{ scrollbarWidth: "none" }}
            className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:max-h-[700px] lg:w-16 lg:flex-col lg:overflow-y-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {galleryImages.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-16 w-14 shrink-0 overflow-hidden border-2 transition-all lg:h-16 lg:w-16 ${
                  safeIndex === idx
                    ? "border-foreground opacity-100"
                    : "border-transparent opacity-60 hover:opacity-90"
                }`}
              >
                <Image
                  src={src}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        ) : null}

        <div
          className="group relative order-1 aspect-[4/5] max-h-[700px] flex-1 cursor-zoom-in overflow-hidden bg-muted lg:order-2"
          onClick={() => setLightboxOpen(true)}
        >
          {/* key on the src so switching thumbnails crossfades rather
              than hard-cutting; the scale settles at the same time so the
              new shot arrives with a little depth. group-hover zoom
              signals the click-to-zoom affordance. */}
          <motion.div
            key={galleryImages[safeIndex]}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: EASE.out }}
          >
            <Image
              src={galleryImages[safeIndex]}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              sizes="(min-width: 1024px) 55vw, 100vw"
              priority
            />
          </motion.div>

          {/* Top-right expand affordance with a tooltip on hover. The
              previous always-on "Click to zoom" pill sat over the image
              permanently; an icon that explains itself only when hovered
              keeps the photograph unobstructed.

              Shown for any image, not just galleries with more than one —
              a single image is just as zoomable, and hiding the cue there
              made the behaviour look inconsistent. */}
          {/* Uses the shared shadcn Tooltip, same as the product card's
              compare and quick-view controls — one tooltip behaviour
              across the theme rather than a hand-rolled variant here. */}
          <div className="absolute right-4 top-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => {
                    // The tile itself opens the lightbox too, so without
                    // this the click fires both handlers.
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Enlarge image"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xs bg-foreground/85 text-background backdrop-blur-sm transition-colors duration-300 hover:bg-foreground"
                >
                  <Maximize2 className="size-4" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent side="left">Click to enlarge</TooltipContent>
            </Tooltip>
          </div>

          {galleryImages.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>
      </div>

      <ImageLightbox
        images={galleryImages}
        currentIndex={safeIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={goPrev}
        onNext={goNext}
        onSelect={setActiveIndex}
        productName={product.name}
      />
    </>
  );
}
