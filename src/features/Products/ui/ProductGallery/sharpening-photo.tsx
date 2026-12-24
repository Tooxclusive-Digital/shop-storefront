"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { usePhotoBlur } from "@/shared/photos/photo-blur-context";

/**
 * A photo that fills its box, showing a small copy of itself until the
 * large one arrives. Give `previewSizes` the `sizes` of a copy the page
 * already shows (its thumbnail, or the photo that was pressed): it is
 * then the same file, already in the browser, and shows at once.
 *
 * `blurred` starts it on the blur that came inside the page, for a photo
 * that covers its box. One shown whole has empty space around it, which
 * the blur would fill.
 */
export function SharpeningPhoto({
  previewSizes,
  blurred = false,
  onPreview,
  onSharp,
  className,
  alt,
  ...photo
}: Omit<ImageProps, "fill" | "onLoad" | "src"> & {
  src: string;
  previewSizes: string;
  blurred?: boolean;
  /** The small copy is in. */
  onPreview?: () => void;
  /** The large one is in. */
  onSharp?: () => void;
}) {
  const [sharp, setSharp] = useState<string | null>(null);
  const blurOf = usePhotoBlur();

  return (
    <>
      {sharp === photo.src ? null : (
        <Image
          src={photo.src}
          alt=""
          aria-hidden
          fill
          sizes={previewSizes}
          style={photo.style}
          className={className}
          loading={photo.priority ? "eager" : photo.loading}
          onLoad={onPreview}
          {...(blurred ? blurOf(photo.src) : undefined)}
        />
      )}
      <Image
        {...photo}
        alt={alt}
        fill
        className={className}
        onLoad={() => {
          setSharp(photo.src);
          onSharp?.();
        }}
      />
    </>
  );
}
