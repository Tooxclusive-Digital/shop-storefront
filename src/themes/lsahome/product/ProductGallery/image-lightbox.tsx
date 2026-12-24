"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { SharpeningPhoto } from "@/features/Products/ui/ProductGallery/sharpening-photo";
import { PHOTO_SIZES, THUMB_SIZES } from "./photo-sizes";

interface ImageLightboxProps {
  images: string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  /** Jump straight to an image — what the thumbnail strip needs, since
   *  prev/next cannot express "go to the fourth one". */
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

  // `document` does not exist during SSR, so there is nothing to portal
  // into until the client has it. Checked directly rather than via a
  // mounted flag, which would setState in an effect on every mount.
  if (!isOpen || typeof document === "undefined") return null;

  // The photo on show, and the ones either side of it so the arrows find
  // theirs already loaded.
  const last = images.length - 1;
  const near = new Set([
    currentIndex,
    currentIndex === last ? 0 : currentIndex + 1,
    currentIndex === 0 ? last : currentIndex - 1,
  ]);

  // Portaled to document.body, not rendered in place. The gallery sits
  // inside a `lg:sticky` wrapper on the product page, and a sticky
  // element creates its own stacking context — so an inline overlay can
  // only ever stack against its siblings inside that wrapper, never
  // against the sticky header outside it. No z-index fixes that; the
  // node has to leave the context. (Same reason the admin's sidebar
  // account menu is portaled.)
  return createPortal(
    <div
      // z-9999 is the app's "above everything" tier, shared with
      // loading-progress and the mobile footer. It only means anything
      // because of the portal above — inside the sticky wrapper this
      // value did nothing at all.
      className="fixed inset-0 z-9999 flex items-center justify-center bg-foreground/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-white/90 md:right-6 md:top-6"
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
            className="absolute left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-white/90 md:left-6"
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
            className="absolute right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground shadow-md transition-colors hover:bg-white/90 md:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      ) : null}

      <div
        className="flex h-[85vh] max-w-[90vw] flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* min-h-0 + flex-1: the thumbnail strip and counter below are
            fixed-height, so the image is what yields when the viewport
            is short. A hard 75vh here plus a 56px strip overflowed the
            85vh cap and pushed the thumbnails off-screen. */}
        <div className="relative min-h-0 w-[90vw] max-w-3xl flex-1">
          {images.map((src, idx) =>
            near.has(idx) ? (
              <div
                key={src}
                aria-hidden={idx !== currentIndex}
                className={`absolute inset-0 ${idx === currentIndex ? "" : "invisible"}`}
              >
                <SharpeningPhoto
                  src={src}
                  alt={`${productName} — view ${idx + 1} of ${images.length}`}
                  className="object-contain"
                  sizes={PHOTO_SIZES}
                  previewSizes={THUMB_SIZES}
                  loading="eager"
                />
              </div>
            ) : null,
          )}
        </div>

        {images.length > 1 ? (
          // Thumbnails rather than dots: at this size a shopper is
          // comparing shots of the same product, and a dot says only
          // "there is another one" where a thumbnail says which.
          // Scrolls horizontally so a colour with ten photos does not
          // squeeze them, and the scrollbar is hidden to match the
          // strip on the page behind it.
          <div
            style={{ scrollbarWidth: "none" }}
            className="mt-4 flex max-w-[90vw] gap-2 overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(idx);
                }}
                aria-label={`Go to image ${idx + 1}`}
                aria-current={idx === currentIndex ? "true" : undefined}
                className={`relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xs border-2 transition-all ${
                  idx === currentIndex
                    ? "border-background opacity-100"
                    : "border-transparent opacity-50 hover:opacity-90"
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover"
                  sizes={THUMB_SIZES}
                />
              </button>
            ))}
          </div>
        ) : null}

        <span className="mt-2 text-xs text-background/70">
          {currentIndex + 1} / {images.length}
        </span>
      </div>
    </div>,
    document.body,
  );
}
