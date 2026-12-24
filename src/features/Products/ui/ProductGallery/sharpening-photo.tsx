"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/**
 * A photo that fills its box, showing a small copy of itself until the
 * large one arrives. Give `previewSizes` the `sizes` of a copy the page
 * already shows (its thumbnail, or the photo that was pressed): it is
 * then the same file, already in the browser, and shows at once.
 */
export function SharpeningPhoto({
  previewSizes,
  onPreview,
  onSharp,
  className,
  alt,
  ...photo
}: Omit<ImageProps, "fill" | "onLoad" | "src"> & {
  src: string;
  previewSizes: string;
  /** The small copy is in. */
  onPreview?: () => void;
  /** The large one is in. */
  onSharp?: () => void;
}) {
  const [sharp, setSharp] = useState<string | null>(null);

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
          onLoad={onPreview}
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
