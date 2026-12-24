"use client";

import { useState, type CSSProperties } from "react";
import type { Product } from "@/features/Products/types/products";
import { cn } from "@/lib/utils";
import type { Measure } from "../facts/measure";

/**
 * Everything here is drawn in centimetres: `--s` is how many pixels one
 * of them is, set by whoever lays the drawings out side by side.
 */
const cm = (n: number) => `calc(var(--s) * ${n})`;

/** The ticks along a tape measure, one every 5 cm. */
const TICKS: CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(90deg, currentColor 0 1.2px, transparent 1.2px calc(var(--s) * 5))",
  backgroundSize: "100% 7px",
  backgroundRepeat: "no-repeat",
};

/** The tape under a size: laid out for the one picked, a line for others. */
export function Tape({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "my-1.75 block h-3.75 w-full rounded-[2px] border-t-[1.5px] transition-colors",
        on ? "border-foreground bg-(--tape)" : "border-foreground/20",
      )}
      style={on ? TICKS : undefined}
    />
  );
}

/** Photos to try for a drawing, the variant's own first. */
export function photosToCut(product: Product, own?: string | null) {
  const seen = new Set<string>();
  return [own, ...(product.images ?? []).map((i) => i.src)].filter(
    (src): src is string => !!src && !seen.has(src) && !!seen.add(src),
  );
}

export const cutoutSrc = (photos: string[], measure: Measure) => {
  const q = new URLSearchParams();
  for (const src of photos.slice(0, 5)) q.append("src", src);
  q.set("ratio", (measure.width / (measure.full ?? measure.height)).toFixed(2));
  return `/product-cutout?${q}`;
};

const WOVEN: CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(0deg, rgb(255 255 255 / .1) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(0 0 0 / .05) 0 2px, transparent 2px 7px)",
};

/** A basket or box: its photo cut out, or its outline when none fits. */
function Standing({ measure, photos }: { measure: Measure; photos: string[] }) {
  const src = photos.length ? cutoutSrc(photos, measure) : null;
  const [failed, setFailed] = useState<string | null>(null);

  if (src && failed !== src) {
    return (
      <span
        className="flex items-end"
        style={{ width: cm(measure.width), minHeight: cm(measure.height) }}
      >
        {/* A photo cut to the product by our own route, already small. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          // One that failed before this ran told nobody about it.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailed(src);
          }}
          src={src}
          alt=""
          onError={() => setFailed(src)}
          className="block h-auto w-full mix-blend-multiply"
        />
      </span>
    );
  }
  return (
    <span className="relative block" style={{ width: cm(measure.width) }}>
      {/* A handle at each end, as tall as the shop says they are. */}
      <span
        aria-hidden
        className="flex justify-between px-[7%]"
        style={{ height: cm((measure.full ?? measure.height) - measure.height) }}
      >
        {[0, 1].map((side) => (
          <span
            key={side}
            className="block h-full w-[20%] rounded-t-full border-[2.5px] border-b-0 border-[#a5836d]"
          />
        ))}
      </span>
      <span
        className="block rounded-b-[5px] border-t-4 border-[#a5836d] bg-(--tape) shadow-[0_8px_14px_-5px_rgb(13_46_33/.35)]"
        style={{ height: cm(measure.height), ...WOVEN }}
      />
    </span>
  );
}

const TOWEL =
  "linear-gradient(180deg, transparent 82%, rgb(255 255 255 / .28) 82% 83.5%, transparent 83.5% 85%, rgb(255 255 255 / .28) 85% 86.5%, transparent 86.5%), repeating-linear-gradient(0deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 3px)";
const CUSHION =
  "radial-gradient(75% 75% at 42% 36%, rgb(255 255 255 / .3), transparent 70%)";
const CLOTH =
  "repeating-linear-gradient(45deg, rgb(255 255 255 / .1) 0 2px, transparent 2px 5px)";

/** Something laid flat: a towel with its bands, a cushion, a throw. */
function Flat({
  measure,
  hex,
  about,
}: {
  measure: Measure;
  hex: string;
  about: string;
}) {
  const cushion = /pillow|cushion/i.test(about);
  const towel = /towel|bath sheet|bath mat/i.test(about);
  return (
    <span
      className={cn(
        "block shadow-[0_8px_14px_-5px_rgb(13_46_33/.35),inset_0_0_0_1px_rgb(13_46_33/.12)] transition-colors duration-200",
        cushion ? "rounded-[7px]" : "rounded-[2px]",
      )}
      style={{
        width: cm(measure.width),
        height: cm(measure.height),
        backgroundColor: hex,
        backgroundImage: cushion ? CUSHION : towel ? TOWEL : CLOTH,
      }}
    />
  );
}

/** Cloth of no particular colour, for a product that names none. */
export const PLAIN_CLOTH = "#D9CCC1";

/** One size of a product, drawn to scale. */
export function SizeDrawing({
  product,
  measure,
  photos,
  hex,
}: {
  product: Pick<Product, "name" | "categories">;
  measure: Measure;
  photos: string[];
  hex?: string | null;
}) {
  if (!measure.flat) return <Standing measure={measure} photos={photos} />;
  const about = [
    product.name,
    ...(product.categories ?? []).map((c) => c.name),
  ].join(" ");
  return <Flat measure={measure} hex={hex || PLAIN_CLOTH} about={about} />;
}

/**
 * How big a centimetre is, so that several drawings fit side by side and
 * none is taller than `tallest` pixels. Needs an `@container` around it.
 */
export function scaleFor(
  measures: Measure[],
  { gap, largest, tallest }: { gap: number; largest: number; tallest: number },
) {
  const across =
    measures.reduce((sum, m) => sum + m.width, 0) +
    gap * Math.max(0, measures.length - 1);
  const up = Math.max(...measures.map((m) => m.full ?? m.height));
  return `min(${largest}px, ${(tallest / up).toFixed(3)}px, calc((100cqw - 24px) / ${across.toFixed(1)}))`;
}
