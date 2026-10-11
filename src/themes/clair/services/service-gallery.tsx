"use client";

import { useState } from "react";
import Image from "next/image";

type Photo = { id: string; url: string; alt: string | null };

/** A service's photos: the chosen one large, the rest as thumbnails under it. */
export function ClairServiceGallery({
  photos,
  name,
}: {
  photos: Photo[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const current = photos[active] ?? photos[0];

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-[20px] bg-muted">
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt || name}
          fill
          priority
          sizes="(min-width: 768px) 58vw, 100vw"
          className="object-cover"
        />
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
              className={`relative aspect-square overflow-hidden rounded-2xl bg-muted ${
                i === active
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                  : "opacity-85 hover:opacity-100"
              }`}
            >
              <Image
                src={p.url}
                alt=""
                fill
                sizes="(min-width: 768px) 14vw, 25vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
