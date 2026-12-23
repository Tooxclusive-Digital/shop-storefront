"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { MattressPairSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { hasEnough, type BedProduct } from "./bed-product";
import { sizeKey, useBedSize } from "./bed-size";
import { bedVars, h2, h3, textLink } from "./styles";
import { useBedPrices } from "./ui";

export type MattressWithProduct =
  MattressPairSectionV1["mattresses"][number] & {
    item: BedProduct;
  };

/** A ball resting on the mattress: the deeper it sits, the softer it is. */
function Feel({ sink, label }: { sink: number; label: string }) {
  const dip = 14 + 64 * Math.min(1, Math.max(0, sink));
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 -8 520 90"
      className="mt-4 block h-auto w-full max-w-115"
      fill="none"
    >
      <path
        d={`M2 14H120C180 14 200 ${dip} 260 ${dip}S340 14 400 14H518`}
        stroke="var(--tape)"
        strokeWidth="2.5"
      />
      <circle cx="260" cy={dip - 20} r="18" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

function Mattress({
  mattress,
  start,
}: {
  mattress: MattressWithProduct;
  /** The layer explained before any is tapped. */
  start: number;
}) {
  const size = useBedSize();
  const { canSee, sumOf } = useBedPrices();
  const [layerAt, setLayerAt] = useState(start);
  const { item, layers, name } = mattress;
  const layer = layers[layerAt] ?? layers[0];
  const variant =
    item.variants.find((v) => sizeKey(v.size) === sizeKey(size.name)) ?? null;

  return (
    <article className="flex shrink-0 basis-[min(318px,calc(100vw-60px))] snap-center flex-col md:basis-[46%] lg:block lg:min-w-0 lg:shrink lg:basis-auto">
      <div className="flex aspect-[318/266] items-center lg:aspect-[1100/820]">
        <div className="relative w-full lg:w-[88%]">
          <Image
            src={mattress.image.src}
            alt={mattress.image.alt ?? `${name} pulled apart into its layers`}
            width={mattress.image.width}
            height={mattress.image.height}
            sizes="(min-width: 1024px) 40vw, 320px"
            className="h-auto w-full"
          />
          {/* Numbers on the picture, over the small ones printed in it.
              On small screens they only point, and just the picked one has
              its number; the row below has room for a finger. */}
          {layers.map((l, i) => (
            <button
              key={l.name}
              type="button"
              aria-label={`Layer ${i + 1}, ${l.name}`}
              aria-pressed={i === layerAt}
              onClick={() => setLayerAt(i)}
              className={cn(
                "absolute grid h-[clamp(18px,1.75vw,28px)] w-11 -translate-1/2 cursor-pointer place-items-center max-lg:pointer-events-none",
                i === layerAt ? "z-1 max-lg:h-6" : "max-lg:h-[15px]",
              )}
              style={{ left: `${l.x}%`, top: `${l.y}%` }}
              tabIndex={-1}
            >
              <span
                className={cn(
                  "grid aspect-square h-full place-items-center rounded-full text-[11px] leading-none font-bold text-primary transition-colors lg:text-[13px]",
                  i === layerAt
                    ? "bg-(--tape)"
                    : "bg-white max-lg:text-transparent",
                )}
              >
                {i + 1}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        role="group"
        aria-label={`Layers of the ${name}`}
        className="mt-1.5 flex justify-between lg:justify-start lg:gap-2.5"
      >
        {layers.map((l, i) => (
          <button
            key={l.name}
            type="button"
            aria-label={`Layer ${i + 1}, ${l.name}`}
            aria-pressed={i === layerAt}
            onClick={() => setLayerAt(i)}
            className={cn(
              "size-11 cursor-pointer rounded-full font-bold text-primary transition-colors lg:sr-only lg:focus-visible:not-sr-only lg:focus-visible:size-11",
              i === layerAt ? "bg-(--tape)" : "bg-white",
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p
        aria-live="polite"
        className="mt-4 min-h-19.5 text-[16.5px] lg:min-h-13"
      >
        <b className="block font-semibold text-(--tape)">{layer.name}</b>
        <span className="text-white/80">{layer.text}</span>
      </p>

      <h3
        className={cn(
          h3,
          "mt-3.5 text-[32px] leading-[1.08] md:text-[clamp(32px,2.9vw,44px)]",
        )}
      >
        {name}
      </h3>
      {mattress.text ? (
        <p className="mt-2.5 max-w-130 text-[16.5px] text-white/85">
          {mattress.text}
        </p>
      ) : null}
      {typeof mattress.sink === "number" ? (
        <Feel sink={mattress.sink} label={mattress.feel} />
      ) : null}
      <p className="mt-2 font-semibold">{mattress.feel}</p>

      <div className="mt-4.5 flex flex-wrap items-center gap-x-7 gap-y-2">
        {variant && canSee ? (
          <p className="text-2xl font-bold">
            {sumOf([{ variant, quantity: 1 }])}
          </p>
        ) : null}
        <p className="text-white/80">
          {!variant
            ? `Not made in ${size.name}`
            : hasEnough(variant)
              ? `for ${size.name}`
              : `Sold out in ${size.name}`}
        </p>
        <Link
          href={`/products/${item.slug}${variant ? `?variant=${variant.id}` : ""}`}
          className={textLink}
        >
          {mattress.linkLabel ?? `See the ${name}`}
        </Link>
      </div>
    </article>
  );
}

export function MattressPairSection({
  config,
  mattresses,
}: {
  config: MattressPairSectionV1;
  mattresses: MattressWithProduct[];
}) {
  return (
    <section
      style={bedVars}
      className="bg-primary px-(--pad) py-11.5 leading-[1.6] text-primary-foreground lg:py-[clamp(56px,4.9vw,80px)]"
    >
      <h2 className={cn(h2, "max-w-225")}>{config.title}</h2>
      {config.text ? (
        <p className="mt-3.5 mb-[clamp(28px,2.8vw,46px)] max-w-185 text-[17px] text-white/85">
          {config.text}
        </p>
      ) : null}
      <div className="-mx-(--pad) flex snap-x snap-mandatory gap-6 overflow-x-auto px-(--pad) [scrollbar-width:none] lg:mx-0 lg:grid lg:snap-none lg:grid-cols-2 lg:gap-[clamp(32px,6vw,96px)] lg:overflow-visible lg:px-0">
        {mattresses.map((mattress, i) => (
          <Mattress
            key={mattress.item.slug}
            mattress={mattress}
            start={i === 0 ? 0 : Math.floor(mattress.layers.length / 2)}
          />
        ))}
      </div>
      {config.quote ? (
        <blockquote className="mt-[clamp(40px,3.6vw,58px)]">
          <p
            className={cn(
              h2,
              "max-w-235 text-[28px] leading-[1.08] md:text-[clamp(28px,2.8vw,42px)]",
            )}
          >
            “{config.quote.text}”
          </p>
          <footer className="mt-3.5 text-white/80">{config.quote.by}</footer>
        </blockquote>
      ) : null}
    </section>
  );
}
