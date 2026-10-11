"use client";

import { useRef, useState } from "react";
import Image from "next/image";

type Photo = { id: string; url: string; alt: string | null };

/**
 * A service's photos beside its details. On a phone, a strip to swipe
 * through with a count; from md, the chosen photo fills the sticky column
 * and the thumbnails along its foot switch between them.
 */
export function CallaServiceGallery({
  photos,
  name,
}: {
  photos: Photo[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const many = photos.length > 1;

  const onStripScroll = () => {
    const el = stripRef.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <>
      {/* Phone: swipe through */}
      <div className="relative md:hidden">
        <div
          ref={stripRef}
          onScroll={onStripScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {photos.map((p, i) => (
            <div
              key={p.id}
              className="relative aspect-4/5 w-full shrink-0 snap-center bg-muted"
            >
              <Image
                src={p.url}
                alt={p.alt || (i === 0 ? name : `${name}, photo ${i + 1}`)}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {many ? (
          <span className="absolute bottom-3 right-3 rounded-[var(--radius-button,2px)] bg-background/85 px-2 py-0.5 text-[13px] tabular-nums">
            {active + 1} / {photos.length}
          </span>
        ) : null}
      </div>

      {/* From md: the chosen photo, sticky, with thumbnails */}
      <div className="relative hidden bg-muted md:sticky md:top-0 md:block md:h-screen">
        <Image
          key={photos[active]?.id}
          src={photos[active]?.url ?? photos[0].url}
          alt={photos[active]?.alt || name}
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        {many ? (
          // Raised by the header's height (h-21): the column is a screen
          // tall but starts under the header, so its foot is off-screen
          // until the page scrolls.
          <div className="absolute inset-x-0 bottom-21 flex gap-2 p-4">
            {photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === active}
                className={`relative size-14 overflow-hidden bg-muted ring-offset-2 ${
                  i === active
                    ? "ring-2 ring-background"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={p.url}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
