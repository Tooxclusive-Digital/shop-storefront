"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import {
  GalleryVideo,
  type GallerySlide,
} from "@/features/Products/ui/ProductGallery/gallery-media";

export function GalleryLayoutThree({
  slides,
  activeIndex,
  alt,
  portrait = false,
}: {
  slides: GallerySlide[];
  activeIndex: number;
  alt: string;
  /** Size the main image by the column at 6:7 instead of a fixed height. */
  portrait?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showZoom, setShowZoom] = useState(false);
  const [bgPos, setBgPos] = useState("50% 50%");

  // Single image: the active photo (a product with only a video shows it).
  const current: GallerySlide = slides[activeIndex] ?? {
    src: PRODUCT_IMAGE_PLACEHOLDER,
  };
  const src = current.src || PRODUCT_IMAGE_PLACEHOLDER;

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
      <div
        ref={containerRef}
        className={`relative w-full ${portrait ? "aspect-6/7" : "h-100 md:h-162.5"} overflow-hidden ${current.video ? "" : "cursor-zoom-in"}`}
        onMouseEnter={() => setShowZoom(!current.video)}
        onMouseLeave={() => setShowZoom(false)}
        onMouseMove={onMouseMove}
        onTouchStart={() => setShowZoom(false)} // ✅ disable on touch
      >
        {current.video ? (
          <GalleryVideo src={src} label={`${alt} video`} />
        ) : (
          <Image src={src} alt={alt} fill className="object-cover" priority />
        )}

        {/* Zoom overlay */}
        {showZoom && !current.video && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url(${src})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: "200%", // zoom strength
              backgroundPosition: bgPos,
            }}
          />
        )}
      </div>
    </div>
  );
}
