"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { GalleryVideo } from "@/features/Products/ui/ProductGallery/gallery-media";
import type { ProductPhoto } from "../lib/product-photos";
import { TrackArrows, useTrack } from "../product/product-row";

const PhotoViewer = dynamic(
  () => import("./photo-viewer").then((m) => m.PhotoViewer),
  { ssr: false },
);

/** On a wall, the first photo is large and the rest go in pairs. */
const isWide = (i: number, total: number) =>
  i === 0 || (i === total - 1 && total % 2 === 0);

/**
 * A product's photos: on a phone they swipe, with the next one in sight;
 * on a laptop they are all on the page, the first one large. Choosing a
 * colour brings its photos to the front. A shop can have them one at a
 * time on a laptop too.
 */
export function PhotoWall({
  photos,
  name,
  single,
  onPhone,
}: {
  photos: ProductPhoto[];
  name: string;
  /** One at a time on every screen. */
  single?: boolean;
  /** Sits on the photo, on a phone only. */
  onPhone?: React.ReactNode;
}) {
  const [viewing, setViewing] = useState<number | null>(null);
  const track = useTrack(photos.map((p) => p.src).join());
  const { setTrack } = track;
  const strip = useRef<HTMLUListElement>(null);

  const first = photos[0]?.src;
  const seen = useRef(first);
  const backToStart = useEffectEvent(() => {
    if (seen.current === first) return;
    seen.current = first;
    strip.current?.parentElement?.scrollTo({ left: 0 });
  });
  useEffect(() => backToStart(), [first]);

  const alone = photos.length === 1;

  return (
    <div className="relative">
      <div
        ref={setTrack}
        className={`snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          single ? "" : "lg:snap-none lg:overflow-visible"
        }`}
      >
        <ul
          ref={strip}
          className={`flex gap-[3px] ${
            single ? "lg:gap-1" : "lg:grid lg:grid-cols-2 lg:gap-1"
          }`}
        >
          {photos.map((photo, i) => {
            const wide = isWide(i, photos.length);
            return (
              <li
                key={photo.src}
                className={`relative h-[clamp(20rem,47svh,30rem)] shrink-0 snap-start overflow-hidden bg-secondary md:h-[60svh] ${
                  alone ? "w-full" : "w-[90%] md:w-[62%]"
                } ${
                  single
                    ? "lg:h-[min(55rem,85svh)] lg:w-full"
                    : `lg:h-auto lg:w-auto ${
                        wide
                          ? "lg:col-span-2 lg:aspect-square lg:max-h-[60rem] lg:w-full"
                          : "lg:aspect-[438/520]"
                      }`
                }`}
              >
                {photo.video ? (
                  <GalleryVideo src={photo.src} label={`${name}, video`} />
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewing(i)}
                    aria-label={`See photo ${i + 1} of ${name} larger`}
                    className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground"
                  >
                    <Image
                      src={photo.src}
                      alt={
                        photo.colour
                          ? `${name} in ${photo.colour}`
                          : i === 0
                            ? name
                            : `${name}, photo ${i + 1}`
                      }
                      fill
                      priority={i === 0}
                      sizes={
                        wide || single
                          ? "(min-width: 1024px) 62vw, 90vw"
                          : "(min-width: 1024px) 31vw, 90vw"
                      }
                      className="object-cover object-[50%_25%]"
                    />
                  </button>
                )}
                {photo.colour ? (
                  <span className="pointer-events-none absolute right-3 bottom-3 rounded-[var(--radius)] bg-background px-2.5 py-1 text-[15px] text-foreground lg:right-auto lg:left-3">
                    In {photo.colour}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
      {onPhone ? (
        <div className="absolute top-3 right-3 lg:hidden">{onPhone}</div>
      ) : null}
      {single && !alone ? (
        <div className="absolute right-3 bottom-3 hidden rounded-[var(--radius)] bg-background lg:block">
          <TrackArrows track={track} label="the photos" />
        </div>
      ) : null}
      {viewing !== null ? (
        <PhotoViewer
          photos={photos.filter((p) => !p.video)}
          start={viewing}
          name={name}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}
