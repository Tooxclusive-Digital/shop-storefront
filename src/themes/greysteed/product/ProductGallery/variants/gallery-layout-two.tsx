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

export function GalleryLayoutTwo({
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
  /** On a phone, arrows and dots on the photo instead of thumbnails. */
  mobileDots?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const [bgPos, setBgPos] = useState("50% 50%");

  const current: GallerySlide = slides[activeIndex] ?? {
    src: PRODUCT_IMAGE_PLACEHOLDER,
  };
  const src = current.src || PRODUCT_IMAGE_PLACEHOLDER;
  const thumbs = thumbIndexes(slides, 9);
  const swipe = useSwipe(onPrev, onNext);

  const onMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setBgPos(`${x}% ${y}%`);
  };

  return (
    <div
      className={`relative border-b md:border-b-0 ${portrait ? "" : "md:h-162.5"}`}
    >
      {/* mobile: column (thumbs under) | desktop: row (thumbs right) */}
      <div className="flex h-full flex-col md:flex-row">
        {/* Main */}
        <div className="relative flex-1 flex items-center justify-center p-2">
          <div
            ref={containerRef}
            className={`relative w-full ${portrait ? "aspect-6/7" : "h-100 md:h-162.5"} overflow-hidden ${current.video ? "" : "cursor-zoom-in"}`}
            onMouseEnter={() => setShowZoom(!current.video)}
            onMouseLeave={() => setShowZoom(false)}
            onMouseMove={onMouseMove}
            onTouchStart={(e) => {
              setShowZoom(false);
              if (mobileDots) swipe.onTouchStart(e);
            }}
            onTouchEnd={mobileDots ? swipe.onTouchEnd : undefined}
          >
            {current.video ? (
              <GalleryVideo src={src} label={`${alt} video`} />
            ) : (
              <Image
                src={src}
                alt={alt}
                fill
                className="object-cover"
                priority
              />
            )}

            {showZoom && !current.video && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `url(${src})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "250%",
                  backgroundPosition: bgPos,
                }}
              />
            )}

            {mobileDots && slides.length > 1 ? (
              <CarouselControls
                count={slides.length}
                active={activeIndex}
                onPrev={onPrev}
                onNext={onNext}
                onSelect={onSelect}
                tone="dark"
                className="px-3 pb-3 md:hidden"
              />
            ) : null}
          </div>

          {slides.length > 1 && (
            <>
              <button
                onClick={onPrev}
                aria-label="Previous image"
                className={`absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow ${mobileDots ? "hidden md:block" : ""}`}
              >
                <FaArrowLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onNext}
                aria-label="Next image"
                className={`absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow ${mobileDots ? "hidden md:block" : ""}`}
              >
                <FaArrowRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbs */}
        {slides.length > 1 && (
          <>
            {/* ✅ Mobile thumbs (under main), unless the photo carries dots */}
            <div
              className={`md:hidden px-2 pb-3 ${mobileDots ? "hidden" : ""}`}
            >
              <div className="flex gap-3 overflow-x-auto">
                {thumbs.map((index) => (
                  <button
                    key={`${slides[index].src}-${index}`}
                    onClick={() => onSelect(index)}
                    aria-label={slides[index].video ? "Play video" : undefined}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md ${
                      index === activeIndex
                        ? ""
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    {slides[index].video ? (
                      <VideoThumb src={slides[index].src} />
                    ) : (
                      <Image
                        src={slides[index].src || PRODUCT_IMAGE_PLACEHOLDER}
                        alt={alt}
                        fill
                        className="object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ✅ Desktop thumbs (right sidebar) */}
            <aside className="hidden md:flex flex-col gap-3 p-2 w-18 shrink-0 overflow-y-auto">
              {thumbs.map((index) => (
                <button
                  key={`${slides[index].src}-${index}`}
                  onClick={() => onSelect(index)}
                  aria-label={slides[index].video ? "Play video" : undefined}
                  className={`relative w-full aspect-square overflow-hidden ${
                    index === activeIndex
                      ? "ring-2 ring-foreground"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  {slides[index].video ? (
                    <VideoThumb src={slides[index].src} />
                  ) : (
                    <Image
                      src={slides[index].src || PRODUCT_IMAGE_PLACEHOLDER}
                      alt={alt}
                      fill
                      className="object-cover"
                    />
                  )}
                </button>
              ))}
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
