"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/features/Products/types/products";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";
import { cn } from "@/lib/utils";
import { textLink } from "../../home/bed/styles";
import { ImageLightbox } from "../ProductGallery/image-lightbox";
import { band, heading } from "./parts";

/** Four of its photos, two tall and two not. All of them open large. */
export function MattressPhotos({
  product,
  photos,
  mirrored,
}: {
  product: Product;
  photos: NonNullable<MattressPageV1["photos"]>;
  /** The largest on the right. */
  mirrored: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const picked = photos.length
    ? photos
    : (product.images ?? []).map((i) => ({ src: i.src, alt: i.alt }));
  const all = [
    ...new Set([
      ...picked.map((p) => p.src),
      ...(product.images ?? []).map((i) => i.src),
    ]),
  ];
  const shown = picked.slice(0, 4);
  if (!shown.length) return null;

  // Phones swipe through them; from tablets up they make one block.
  const place = mirrored
    ? [
        "md:col-start-3 md:row-span-2",
        "md:col-start-2 md:row-start-1 md:row-span-2",
        "md:col-start-1 md:row-start-1",
        "md:col-start-1 md:row-start-2",
      ]
    : ["md:row-span-2", "md:row-span-2", "", ""];

  return (
    <section className={cn(band, "bg-background")}>
      <div className="mb-[clamp(18px,2vw,30px)] flex items-end justify-between gap-5">
        <h2 className={heading}>Up close</h2>
        {all.length > shown.length ? (
          <button
            type="button"
            onClick={() => setOpen(0)}
            className={cn(textLink, "shrink-0 cursor-pointer")}
          >
            See all {all.length} photos
          </button>
        ) : null}
      </div>
      <div
        className={cn(
          "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 md:mx-0 md:grid md:h-[clamp(420px,40vw,640px)] md:grid-rows-2 md:gap-[clamp(10px,1vw,16px)] md:overflow-visible md:px-0",
          mirrored
            ? "md:grid-cols-[1fr_1fr_1.36fr]"
            : "md:grid-cols-[1.36fr_1fr_1fr]",
        )}
      >
        {shown.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            aria-label={`Open the photo${photo.alt ? `: ${photo.alt}` : ""}`}
            onClick={() => setOpen(all.indexOf(photo.src))}
            className={cn(
              "relative h-[70vw] flex-[0_0_72vw] cursor-pointer snap-start overflow-hidden rounded-[3px] md:h-auto md:min-h-0",
              shown.length === 4 ? place[i] : "md:row-span-2",
            )}
          >
            <Image
              src={photo.src}
              alt=""
              fill
              sizes="(min-width: 768px) 40vw, 72vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      <ImageLightbox
        images={all}
        currentIndex={open ?? 0}
        isOpen={open !== null}
        onClose={() => setOpen(null)}
        onPrev={() => setOpen((i) => ((i ?? 0) - 1 + all.length) % all.length)}
        onNext={() => setOpen((i) => ((i ?? 0) + 1) % all.length)}
        onSelect={setOpen}
        productName={product.name}
      />
    </section>
  );
}
