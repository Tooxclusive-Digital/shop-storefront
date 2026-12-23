"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { GalleryLayoutOne } from "../../../ProductGallery/variants/gallery-layout-one";
import { GalleryLayoutTwo } from "../../../ProductGallery/variants/gallery-layout-two";
import { GalleryLayoutThree } from "../../../ProductGallery/variants/gallery-layout-three";

interface BundleGalleryProps {
  images: string[];
  alt: string;
  /** The picture to bring forward — the item the shopper last picked for. */
  focusImage?: string | null;
  config?: NonNullable<NonNullable<StorefrontConfigV1["ui"]>["product"]>;
}

// The store's own product gallery layout (whichever the merchant chose for
// products), so a bundle looks like every other product page — rather than
// a grid of equal tiles in a box with its own scrollbar.
export function BundleGallery({
  images,
  alt,
  focusImage,
  config,
}: BundleGalleryProps) {
  const list = images.length ? images : [PRODUCT_IMAGE_PLACEHOLDER];
  const slides = list.map((src) => ({ src }));
  const [activeImage, setActiveImage] = useState(0);
  const safeActive = Math.min(activeImage, list.length - 1);

  const showFocusImage = useEffectEvent((src?: string | null) => {
    if (!src) return;
    const idx = list.indexOf(src);
    if (idx !== -1) setActiveImage(idx);
  });

  useEffect(() => {
    showFocusImage(focusImage);
  }, [focusImage]);

  const goPrev = () =>
    setActiveImage((i) => (i === 0 ? list.length - 1 : i - 1));
  const goNext = () =>
    setActiveImage((i) => (i >= list.length - 1 ? 0 : i + 1));

  switch (config?.galleryVariant ?? "V1") {
    case "V2":
      return (
        <GalleryLayoutTwo
          slides={slides}
          activeIndex={safeActive}
          onSelect={setActiveImage}
          onPrev={goPrev}
          onNext={goNext}
          alt={alt}
        />
      );
    case "V3":
      return (
        <GalleryLayoutThree
          slides={slides}
          activeIndex={safeActive}
          alt={alt}
        />
      );
    default:
      return (
        <GalleryLayoutOne
          slides={slides}
          activeIndex={safeActive}
          onSelect={setActiveImage}
          onPrev={goPrev}
          onNext={goNext}
          alt={alt}
        />
      );
  }
}
