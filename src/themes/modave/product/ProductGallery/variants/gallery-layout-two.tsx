"use client";

import Image from "next/image";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { useRef, useState } from "react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";

export function GalleryLayoutTwo({
  images,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
  alt,
  portrait = false,
}: {
  images: string[];
  activeIndex: number;
  onSelect: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
  alt: string;
  /** Size the main image by the column at 6:7 instead of a fixed height. */
  portrait?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const [bgPos, setBgPos] = useState("50% 50%");

  const src = images[activeIndex] || PRODUCT_IMAGE_PLACEHOLDER;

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
            className={`relative w-full ${portrait ? "aspect-6/7" : "h-100 md:h-162.5"} overflow-hidden cursor-zoom-in`}
            onMouseEnter={() => setShowZoom(true)}
            onMouseLeave={() => setShowZoom(false)}
            onMouseMove={onMouseMove}
            onTouchStart={() => setShowZoom(false)}
          >
            <Image src={src} alt={alt} fill className="object-cover" priority />

            {showZoom && (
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
          </div>

          {images.length > 1 && (
            <>
              <button
                onClick={onPrev}
                aria-label="Previous image"
                className="absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow"
              >
                <FaArrowLeft className="h-5 w-5" />
              </button>
              <button
                onClick={onNext}
                aria-label="Next image"
                className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow"
              >
                <FaArrowRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbs */}
        {images.length > 1 && (
          <>
            {/* ✅ Mobile thumbs (under main) */}
            <div className="md:hidden px-2 pb-3">
              <div className="flex gap-3 overflow-x-auto">
                {images.slice(0, 9).map((thumbSrc, index) => (
                  <button
                    key={`${thumbSrc}-${index}`}
                    onClick={() => onSelect(index)}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md ${
                      index === activeIndex
                        ? ""
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={thumbSrc || PRODUCT_IMAGE_PLACEHOLDER}
                      alt={alt}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* ✅ Desktop thumbs (right sidebar) */}
            <aside className="hidden md:flex flex-col gap-3 p-2 w-18 shrink-0 overflow-y-auto">
              {images.slice(0, 9).map((thumbSrc, index) => (
                <button
                  key={`${thumbSrc}-${index}`}
                  onClick={() => onSelect(index)}
                  className={`relative w-full aspect-square overflow-hidden ${
                    index === activeIndex
                      ? "ring-2 ring-foreground"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={thumbSrc || PRODUCT_IMAGE_PLACEHOLDER}
                    alt={alt}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
