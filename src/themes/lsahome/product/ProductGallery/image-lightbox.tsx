"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageLightboxProps {
  images: string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  /** Jump straight to an image — what the dots need, since prev/next
   *  cannot express "go to the fourth one". */
  onSelect?: (index: number) => void;
  productName: string;
}

export function ImageLightbox({
  images,
  currentIndex,
  isOpen,
  onClose,
  onPrev,
  onNext,
  onSelect,
  productName,
}: ImageLightboxProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKey);
    if (isOpen) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, onPrev, onNext]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 text-background transition-colors hover:bg-background/30 md:right-6 md:top-6"
        aria-label="Close lightbox"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 text-background transition-colors hover:bg-background/30 md:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 text-background transition-colors hover:bg-background/30 md:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      ) : null}

      <div
        className="flex max-h-[85vh] max-w-[90vw] flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[75vh] w-[90vw] max-w-3xl">
          <Image
            src={images[currentIndex]}
            alt={`${productName} — view ${currentIndex + 1} of ${images.length}`}
            fill
            className="object-contain"
            sizes="90vw"
          />
        </div>

        {images.length > 1 ? (
          <div className="mt-4 flex items-center gap-3">
            {/* Real buttons, not spans: these looked interactive but did
                nothing, so clicking a dot in the lightbox appeared broken
                next to the working chevrons. */}
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(idx);
                }}
                aria-label={`Go to image ${idx + 1}`}
                aria-current={idx === currentIndex ? "true" : undefined}
                className={`h-2.5 cursor-pointer rounded-full transition-all ${
                  idx === currentIndex
                    ? "w-6 bg-background"
                    : "w-2.5 bg-background/40 hover:bg-background/70"
                }`}
              />
            ))}
          </div>
        ) : null}

        <span className="mt-2 text-xs text-background/70">
          {currentIndex + 1} / {images.length}
        </span>
      </div>
    </div>
  );
}
