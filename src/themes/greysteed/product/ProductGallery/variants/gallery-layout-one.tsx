"use client";

import Image from "next/image";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { useRef, useState } from "react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import {
  GalleryVideo,
  VideoThumb,
  thumbIndexes,
  useSwipe,
  type GallerySlide,
} from "@/features/Products/ui/ProductGallery/gallery-media";
import { CarouselControls } from "@/shared/ui/carousel-controls";

export function GalleryLayoutOne({
  slides,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
  alt,
  portrait = false,
  mobileDots = false,
}: {
  slides: GallerySlide[];
  activeIndex: number;
  onSelect: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
  alt: string;
  /** Size the main image by the column at 6:7 instead of a fixed height. */
  portrait?: boolean;
  /**
   * On a phone, no thumbnail strip: the photo takes the width, with
   * arrows in its bottom corners and a dot per image between them, and
   * a swipe steps through. Venam's product page turns it on.
   */
  mobileDots?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const [bgPos, setBgPos] = useState("50% 50%");

  const safeSlides: GallerySlide[] = slides?.length
    ? slides
    : [{ src: PRODUCT_IMAGE_PLACEHOLDER }];
  const hasMultiple = safeSlides.length > 1;

  const current = safeSlides[activeIndex] ?? safeSlides[0];
  const src = current.src || PRODUCT_IMAGE_PLACEHOLDER;
  const thumbs = thumbIndexes(safeSlides, 9);
  const swipe = useSwipe(onPrev, onNext);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const SPEED = 0.5; // 0.3 = slow, 0.6 = smooth, 1 = instant

    const x =
      ((e.clientX - rect.left) / rect.width) * 100 * SPEED + 50 * (1 - SPEED);

    const y =
      ((e.clientY - rect.top) / rect.height) * 100 * SPEED + 50 * (1 - SPEED);

    setBgPos(`${x}% ${y}%`);
  };

  return (
    <div
      className={`relative border-b md:border-b-0 ${portrait ? "" : "md:h-162.5"}`}
    >
      {/* mobile: column (thumbs under) | desktop: row (thumbs left) */}
      <div className="flex h-full flex-col md:flex-row">
        {/* ✅ Desktop thumbs (left) */}
        {hasMultiple && (
          <aside className="hidden md:flex flex-col gap-3 p-2 w-18 shrink-0 overflow-y-auto">
            {thumbs.map((index) => (
              <button
                key={`${safeSlides[index].src}-${index}`}
                onClick={() => onSelect(index)}
                className={`relative w-full aspect-square overflow-hidden ${
                  index === activeIndex
                    ? "ring-2 ring-foreground"
                    : "opacity-70 hover:opacity-100"
                }`}
                aria-label={
                  safeSlides[index].video
                    ? "Play video"
                    : `Select image ${index + 1}`
                }
                type="button"
              >
                {safeSlides[index].video ? (
                  <VideoThumb src={safeSlides[index].src} />
                ) : (
                  <Image
                    src={safeSlides[index].src || PRODUCT_IMAGE_PLACEHOLDER}
                    alt={alt}
                    fill
                    className="object-cover"
                  />
                )}
              </button>
            ))}
          </aside>
        )}

        {/* Main */}
        <div className="relative flex-1 flex items-center justify-center p-2">
          <div
            ref={containerRef}
            className={`relative w-full ${portrait ? "aspect-6/7" : "h-100 md:h-162.5"} overflow-hidden ${current.video ? "" : "cursor-zoom-in"}`}
            onMouseEnter={() => setShowZoom(!current.video)}
            onMouseLeave={() => setShowZoom(false)}
            onMouseMove={onMouseMove}
            onTouchStart={(e) => {
              setShowZoom(false); // disable zoom on touch
              if (mobileDots) swipe.onTouchStart(e);
            }}
            onTouchEnd={mobileDots ? swipe.onTouchEnd : undefined}
          >
            {current.video ? (
              <GalleryVideo src={src} label={`${alt} video`} />
            ) : (
              <Image src={src} alt={alt} fill className="object-cover" />
            )}

            {/* Zoom overlay */}
            {showZoom && !current.video && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `url(${src})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "170%",
                  backgroundPosition: bgPos,
                }}
              />
            )}

            {mobileDots && hasMultiple ? (
              <CarouselControls
                count={safeSlides.length}
                active={activeIndex}
                onPrev={onPrev}
                onNext={onNext}
                onSelect={onSelect}
                tone="dark"
                className="px-3 pb-3 md:hidden"
              />
            ) : null}
          </div>

          {/* Arrows (only if multiple images) */}
          {hasMultiple && (
            <>
              <button
                onClick={onPrev}
                aria-label="Previous image"
                className={`absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow ${mobileDots ? "hidden md:block" : ""}`}
                type="button"
              >
                <FaArrowLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onNext}
                aria-label="Next image"
                className={`absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow ${mobileDots ? "hidden md:block" : ""}`}
                type="button"
              >
                <FaArrowRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* ✅ Mobile thumbs (under main), unless the photo carries dots */}
        {hasMultiple && !mobileDots && (
          <div className="md:hidden px-2 pb-3">
            <div
              style={{ scrollbarWidth: "none" }}
              className="flex gap-3 overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {thumbs.map((index) => (
                <button
                  key={`${safeSlides[index].src}-${index}`}
                  onClick={() => onSelect(index)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md ${
                    index === activeIndex ? "" : "opacity-70 hover:opacity-100"
                  }`}
                  aria-label={
                    safeSlides[index].video
                      ? "Play video"
                      : `Select image ${index + 1}`
                  }
                  type="button"
                >
                  {safeSlides[index].video ? (
                    <VideoThumb src={safeSlides[index].src} />
                  ) : (
                    <Image
                      src={safeSlides[index].src || PRODUCT_IMAGE_PLACEHOLDER}
                      alt={alt}
                      fill
                      className="object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
