"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Maximize2, Play } from "lucide-react";
import { GalleryVideo } from "@/features/Products/ui/ProductGallery/gallery-media";
import { SharpeningPhoto } from "@/features/Products/ui/ProductGallery/sharpening-photo";
import type { ProductPhoto } from "../../adire/lib/product-photos";
import { fieldCorners } from "../lib/styles";

const PhotoViewer = dynamic(
  () =>
    import("../../adire/product-page/photo-viewer").then((m) => m.PhotoViewer),
  { ssr: false },
);

/** How large the photos are: on the page, full screen, and to press. */
const ON_PAGE = "(min-width: 1024px) 40vw, 100vw";
const FULL_SCREEN = "(min-width: 1024px) 62vw, 100vw";
const THUMB = "76px";

/**
 * A product's photos: one large, with the rest down its side on a laptop
 * to press, and to swipe through on a phone. Choosing a colour brings its
 * photos to the front.
 */
export function Gallery({
  photos,
  name,
  corner,
}: {
  photos: ProductPhoto[];
  name: string;
  /** Sits on the photo's top corner. */
  corner?: React.ReactNode;
}) {
  const [viewing, setViewing] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const many = photos.length > 1;
  const now = photos[Math.min(at, photos.length - 1)];

  const go = (to: number, behavior: ScrollBehavior = "smooth") => {
    const el = track.current;
    el?.scrollTo({ left: to * el.clientWidth, behavior });
  };

  const first = photos[0]?.src;
  const seen = useRef(first);
  const backToStart = useEffectEvent(() => {
    if (seen.current === first) return;
    seen.current = first;
    go(0, "instant");
    thumbs.current?.scrollTo({ top: 0 });
  });
  useEffect(() => backToStart(), [first]);

  return (
    <div
      className={
        many ? "lg:grid lg:grid-cols-[76px_minmax(0,1fr)] lg:gap-3.5" : ""
      }
    >
      {many ? (
        <div className="relative hidden lg:block">
          <ul
            ref={thumbs}
            className="absolute inset-0 flex flex-col gap-2.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((photo, i) => (
              <li key={photo.src} className="shrink-0">
                <button
                  type="button"
                  aria-label={
                    photo.video
                      ? `Video of ${name}`
                      : `Photo ${i + 1}${photo.colour ? `, ${photo.colour}` : ""}`
                  }
                  aria-current={i === at || undefined}
                  onClick={() => go(i)}
                  className={`relative block h-24 w-full cursor-pointer overflow-hidden border-2 bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground ${fieldCorners} ${
                    i === at
                      ? "border-(color:--brand-ink) dark:border-foreground"
                      : "border-border hover:border-foreground/40"
                  }`}
                >
                  {photo.video ? (
                    <Play
                      className="absolute inset-0 m-auto size-6"
                      strokeWidth={1.7}
                      aria-hidden
                    />
                  ) : (
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes={THUMB}
                      className="object-cover object-[50%_20%]"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="relative min-w-0">
        <ul
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
          }}
          className="flex h-[clamp(20rem,42svh,30rem)] snap-x snap-mandatory overflow-x-auto bg-secondary [scrollbar-width:none] md:h-[56svh] lg:h-[560px] lg:border lg:border-border lg:rounded-[calc(var(--radius)*1.6)] xl:h-[640px] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((photo, i) => (
            <li
              key={photo.src}
              className="relative w-full shrink-0 snap-center overflow-hidden"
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
                  <SharpeningPhoto
                    src={photo.src}
                    alt={
                      photo.colour
                        ? `${name} in ${photo.colour}`
                        : i === 0
                          ? name
                          : `${name}, photo ${i + 1}`
                    }
                    priority={i === 0}
                    loading={
                      i > 0 && Math.abs(i - at) <= 1 ? "eager" : undefined
                    }
                    sizes={ON_PAGE}
                    previewSizes={THUMB}
                    blurred
                    className="object-cover object-[50%_25%]"
                  />
                </button>
              )}
            </li>
          ))}
        </ul>

        {corner ? (
          <div className="absolute top-3 right-3.5 rounded-full border border-border lg:top-3.5">
            {corner}
          </div>
        ) : null}
        {many || now?.colour ? (
          <p
            className={`pointer-events-none absolute bottom-3 left-3.5 rounded-full bg-foreground/85 px-3 py-1 text-[14px] font-semibold text-background lg:bottom-3.5 ${
              now?.colour ? "" : "lg:hidden"
            }`}
          >
            <span className="lg:hidden">
              {Math.min(at, photos.length - 1) + 1} of {photos.length}
              {now?.colour ? ", " : ""}
            </span>
            {now?.colour ? (
              <>
                <span className="lg:hidden">in </span>
                {now.colour}
              </>
            ) : null}
          </p>
        ) : null}
        {now && !now.video ? (
          <button
            type="button"
            onClick={() => setViewing(at)}
            className="absolute right-3.5 bottom-3.5 hidden h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 text-[15px] font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:flex"
          >
            <Maximize2 className="size-4" strokeWidth={1.9} aria-hidden />
            Full screen
          </button>
        ) : null}
      </div>

      {viewing !== null ? (
        <PhotoViewer
          photos={photos.filter((p) => !p.video)}
          start={viewing}
          name={name}
          sizes={FULL_SCREEN}
          onPage={() => ON_PAGE}
          onClose={() => setViewing(null)}
        />
      ) : null}
    </div>
  );
}
