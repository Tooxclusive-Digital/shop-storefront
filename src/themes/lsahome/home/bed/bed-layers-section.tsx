"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  BedLayersSectionV1,
  BedLayerV1,
} from "@/config/types/pages/Home/home-sections.types";
import { normOption } from "@/features/Products/lib/variant-options";
import {
  hasEnough,
  isColor,
  type BedProduct,
  type BedVariant,
} from "./bed-product";
import { inSize, sizeKey, useBedSize, type BedSize } from "./bed-size";
import { bedVars, button, h2 } from "./styles";
import { ColorDots, useBedPrices } from "./ui";
import { useBedBag } from "./use-bed-bag";

export type LayerWithProduct = BedLayerV1 & { item: BedProduct };

const COUNT = ["", "One", "Two", "Three", "Four"];

/** The colours the product comes in: the merchant's order, then the rest. */
const colorsOf = (layer: LayerWithProduct) => {
  const { item, colors = [] } = layer;
  const made = [...new Set(item.variants.flatMap((v) => v.color ?? []))];
  const known = colors.filter((c) =>
    made.some((m) => normOption(m) === normOption(c.name)),
  );
  const rest = made.filter(
    (m) => !known.some((c) => normOption(c.name) === normOption(m)),
  );
  return [
    ...known,
    ...rest.map((name) => ({ name, hex: undefined, src: undefined })),
  ].map((c) => ({
    ...c,
    hex: c.hex ?? item.swatches[normOption(c.name)] ?? "#D9D9D9",
  }));
};

/** What this bed takes of one layer, and whether the shop has it. */
function fitLayer(
  layer: LayerWithProduct,
  size: BedSize,
  pickedColor?: string,
) {
  const fit = layer.fits?.[size.name];
  const wanted = fit?.size ?? size.name;
  const quantity = Math.max(fit?.quantity ?? 1, layer.item.moq);
  const made = layer.item.variants.filter(
    (v) => !layer.item.sizeOption || sizeKey(v.size) === sizeKey(wanted),
  );
  const inColor = (color?: string | null): BedVariant | null =>
    made.find((v) => isColor(v, color)) ?? null;

  const dots = colorsOf(layer).map((c) => ({
    ...c,
    soldOut: !hasEnough(inColor(c.name), quantity),
  }));
  // Until a colour is picked, the first one there is; a picked one stays.
  const color =
    pickedColor ?? dots.find((d) => !d.soldOut)?.name ?? dots[0]?.name ?? null;
  const variant = inColor(color);

  return {
    variant,
    quantity,
    dots,
    dot: dots.find((d) => d.name === color) ?? null,
    ready: hasEnough(variant, quantity),
    note: fit?.quantity
      ? `${COUNT[quantity] ?? quantity}, ${wanted} size`
      : fit?.size
        ? `In ${wanted} size`
        : layer.note,
  };
}

/** A layer on its own. A colour with no picture tints the first one. */
function CutOut({ src, tint }: { src: string; tint?: string }) {
  return (
    <span className="relative isolate block">
      <Image
        src={src}
        alt=""
        width={900}
        height={327}
        sizes="(min-width: 1024px) 486px, 350px"
        className="h-auto w-full"
      />
      {tint ? (
        <span
          className="absolute inset-0 mix-blend-multiply transition-colors duration-300"
          style={{
            backgroundColor: tint,
            maskImage: `url("${src}")`,
            maskSize: "100% 100%",
          }}
        />
      ) : null}
    </span>
  );
}

export function BedLayersSection({
  config,
  layers,
}: {
  config: BedLayersSectionV1;
  layers: LayerWithProduct[];
}) {
  const size = useBedSize();
  const { canSee, sells, sumOf } = useBedPrices();
  const { addAll, adding } = useBedBag();
  const [colors, setColors] = useState<Record<string, string>>({});
  const [ticked, setTicked] = useState<Record<string, boolean>>({});
  const [lookId, setLookId] = useState(
    () => (layers.find((l) => l.colors?.length) ?? layers[0]).id,
  );

  const rows = layers.map((layer) => {
    const fit = fitLayer(layer, size, colors[layer.id]);
    return {
      layer,
      ...fit,
      name: layer.name ?? layer.item.name,
      on: fit.ready && (ticked[layer.id] ?? !layer.optional),
    };
  });
  const lines = rows.flatMap(({ on, variant, layer, quantity }) =>
    on && variant
      ? [{ product: layer.item, variant, quantity, image: layer.image.src }]
      : [],
  );
  const look = rows.find((r) => r.layer.id === lookId) ?? rows[0];

  return (
    <section
      id="your-bed"
      style={bedVars}
      className="scroll-mt-14 bg-background px-(--pad) pt-[clamp(52px,4.8vw,78px)] pb-[clamp(48px,4.6vw,74px)] leading-[1.6] text-foreground"
    >
      <h2 className={h2}>{inSize(config.title, size)}</h2>
      {config.text ? (
        <p className="mt-3.5 max-w-160 text-[17px] text-secondary">
          {config.text}
        </p>
      ) : null}

      <div className="mt-7 grid items-start [--r:60px] [--w:min(350px,calc(100vw-40px))] lg:mt-10 lg:grid-cols-[calc(var(--w)+18px)_minmax(0,1fr)] lg:[--r:92px] lg:[--w:400px] xl:grid-cols-[calc(var(--w)+18px)_minmax(0,1fr)_clamp(270px,21.5vw,310px)] xl:[--r:95px] xl:[--w:clamp(410px,33.75vw,486px)]">
        {/* The bed, taken apart. */}
        <div
          className="relative w-[calc(var(--w)+18px)] max-lg:mx-auto max-lg:w-(--w)"
          style={{
            height: `calc(var(--r) * ${rows.length - 1} + var(--w) * 0.383)`,
          }}
        >
          {rows.map(({ layer, on, dot, name }, i) => (
            <button
              key={layer.id}
              type="button"
              aria-label={`Look at ${name}`}
              onClick={() => setLookId(layer.id)}
              className={cn(
                "absolute left-0 w-(--w) cursor-pointer drop-shadow-[0_16px_14px_rgba(13,46,33,.2)] transition-[opacity,transform] duration-350 motion-reduce:transition-none",
                !on && "opacity-20",
                layer.id === look.layer.id &&
                  "-translate-x-3.5 max-lg:translate-x-0",
              )}
              style={{
                zIndex: rows.length - i,
                top: `calc(var(--r) * ${i} + var(--w) * ${(layer.image.shift ?? -1.2) / 100})`,
              }}
            >
              <CutOut
                src={dot?.src ?? layer.image.src}
                tint={dot && !dot.src ? dot.hex : undefined}
              />
            </button>
          ))}
        </div>

        {/* What each one is, on the same line as its picture. */}
        <ul className="max-w-160 max-lg:mt-4 max-lg:max-w-none">
          {rows.map((row) => {
            const { layer, name, variant, on, ready } = row;
            const looking = layer.id === look.layer.id;
            return (
              <li
                key={layer.id}
                className="grid min-h-19 grid-cols-[minmax(0,1fr)_auto_44px] items-center gap-x-3.5 border-t border-border py-2 lg:h-(--r) lg:grid-cols-[32px_minmax(0,1fr)_auto_44px] lg:border-0 lg:py-0 2xl:grid-cols-[44px_minmax(0,1fr)_auto_44px]"
              >
                <i
                  aria-hidden
                  className={cn(
                    "relative -ml-6.5 hidden h-[1.5px] bg-foreground transition-opacity before:absolute before:-top-[3.5px] before:-left-1 before:size-2 before:rounded-full before:bg-foreground lg:block",
                    !on && "opacity-20",
                  )}
                />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setLookId(layer.id)}
                    className={cn(
                      "min-h-7 cursor-pointer text-left text-[16.5px] leading-tight font-semibold decoration-2 underline-offset-[5px] hover:underline max-lg:min-h-9",
                      looking && "underline",
                    )}
                  >
                    {name}
                  </button>
                  {row.dots.length > 1 ? (
                    <ColorDots
                      label={`${name} colour`}
                      className="-ml-1.5"
                      dots={row.dots}
                      picked={row.dot?.name ?? null}
                      onPick={(color) => {
                        setColors((all) => ({ ...all, [layer.id]: color }));
                        setLookId(layer.id);
                      }}
                    />
                  ) : row.note ? (
                    <p className="text-[14.5px] leading-[1.35] text-secondary">
                      {row.note}
                    </p>
                  ) : null}
                </div>
                <p
                  className={cn(
                    "max-w-28 text-right font-semibold",
                    ready ? "whitespace-nowrap" : "text-[14.5px] leading-tight",
                  )}
                >
                  {!variant
                    ? `Not made in ${size.name}`
                    : !ready
                      ? `Sold out in ${size.name}`
                      : canSee
                        ? sumOf([{ variant, quantity: row.quantity }])
                        : null}
                </p>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  aria-label={`Include ${name}`}
                  disabled={!ready}
                  onClick={() => {
                    setTicked((all) => ({ ...all, [layer.id]: !on }));
                    setLookId(layer.id);
                  }}
                  className="grid size-11 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-[5px] border-[1.5px] border-primary text-primary-foreground transition-colors",
                      on && "bg-primary",
                    )}
                  >
                    {on ? <Check className="size-5" strokeWidth={2.6} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="max-lg:mt-7 lg:col-span-full lg:mt-10 lg:grid lg:grid-cols-2 lg:gap-8 xl:col-span-1 xl:mt-0 xl:block xl:pl-9">
          <figure>
            <div className="relative h-56 overflow-hidden rounded-[3px] lg:h-85">
              <Image
                key={look.layer.photo.src}
                src={look.layer.photo.src}
                alt={look.layer.photo.alt ?? `${look.name} on a bed`}
                fill
                sizes="(min-width: 1280px) 310px, (min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 font-semibold">
              {look.name}
              {look.layer.photoNote ? `, ${look.layer.photoNote}` : null}
            </figcaption>
          </figure>

          <div className="mt-5.5 xl:mt-8">
            <p aria-live="polite">
              {lines.length} of {rows.length} layers, in {size.name}
            </p>
            {canSee ? (
              <p className="mt-1 text-[38px] leading-[1.1] font-bold tracking-[-0.025em]">
                {sumOf(lines)}
              </p>
            ) : null}
            {sells ? (
              <button
                type="button"
                className={cn(button, "mt-5 w-full")}
                disabled={adding || !lines.length}
                onClick={() => addAll(lines)}
              >
                {adding
                  ? "Adding your bed…"
                  : (config.buttonLabel ?? "Add the bed to my bag")}
              </button>
            ) : null}
            {config.help ? (
              <p className="mt-3.5 text-[14.5px] text-secondary">
                {config.help.text}{" "}
                <Link
                  href={config.help.href}
                  className="underline underline-offset-[3px]"
                >
                  {config.help.label}
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
