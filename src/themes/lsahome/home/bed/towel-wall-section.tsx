"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { TowelWallSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { normOption } from "@/features/Products/lib/variant-options";
import { hasEnough, isColor, type BedProduct } from "./bed-product";
import { bedVars, button, h2 } from "./styles";
import { useBedPrices } from "./ui";

export function TowelWallSection({
  config,
  product,
}: {
  config: TowelWallSectionV1;
  product: BedProduct;
}) {
  const { canSee, sumOf } = useBedPrices();
  const { image, photo } = config;

  const colors = config.colors
    .filter((c) => product.variants.some((v) => isColor(v, c.name)))
    .map((c) => {
      const variants = product.variants.filter((v) => isColor(v, c.name));
      return {
        name: c.name,
        hex: c.hex ?? product.swatches[normOption(c.name)] ?? "#D9D9D9",
        variants,
        inStock: variants.filter((v) => hasEnough(v, product.moq)).length,
      };
    });
  // Opens on the colour with the most sizes to buy today.
  const [pickedName, setPickedName] = useState(
    () =>
      colors.reduce((best, c) => (c.inStock > best.inStock ? c : best)).name,
  );
  const color = colors.find((c) => c.name === pickedName) ?? colors[0];
  const sizes = config.sizes.map((size) => ({
    ...size,
    variant:
      color.variants.find(
        (v) => normOption(v.size) === normOption(size.name),
      ) ?? null,
  }));
  const buyable = sizes
    .filter((s) => hasEnough(s.variant, product.moq))
    .at(-1)?.variant;

  return (
    <section
      style={bedVars}
      className="bg-background pt-[clamp(52px,4.9vw,80px)] pb-[clamp(48px,4.3vw,70px)] leading-[1.6] text-foreground"
    >
      <h2 className={cn(h2, "px-(--pad)")}>{config.title}</h2>

      <div
        role="group"
        aria-label="Towel colour"
        className="mt-[clamp(32px,2.9vw,46px)] grid h-49 lg:h-[clamp(260px,21.5vw,350px)]"
        style={{
          gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))`,
        }}
      >
        {colors.map((c, i) => {
          const towel = i % image.towels;
          return (
            <button
              key={c.name}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={c === color}
              onClick={() => setPickedName(c.name)}
              className={cn(
                "h-full cursor-pointer bg-no-repeat transition-transform duration-350 ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none",
                c === color ? "-translate-y-4.5" : "hover:-translate-y-1.5",
              )}
              style={{
                backgroundImage: `url("${image.src}"), linear-gradient(${c.hex}, ${c.hex})`,
                backgroundSize: `${image.towels * 100}% 100%, 76% 90%`,
                backgroundPosition: `${(towel / Math.max(1, image.towels - 1)) * 100}% 0, 50% 70%`,
              }}
            />
          );
        })}
      </div>
      <div
        aria-hidden
        className="relative z-1 h-[11px] bg-[linear-gradient(#DDC1B2,var(--tape)_30%,#BF9883)] shadow-[0_14px_22px_-4px_rgba(13,46,33,.2)]"
      />

      <div className="grid items-end gap-[clamp(32px,5vw,80px)] px-(--pad) pt-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          <h3
            aria-live="polite"
            className={cn(
              h2,
              "text-[32px] leading-[1.08] md:text-[clamp(32px,3vw,46px)]",
            )}
          >
            {color.name}
          </h3>
          <ul className="mt-6 flex items-end gap-x-[clamp(12px,2.6vw,40px)] gap-y-4.5 [--k:1.1px] max-lg:flex-wrap max-sm:justify-between max-sm:gap-x-2 max-sm:[--k:0.74px] lg:[--k:1.32px]">
            {sizes.map(({ variant, ...size }) => {
              const drawn = size.width && size.height;
              return (
                <li
                  key={size.name}
                  className={cn(
                    !drawn && "max-sm:basis-full lg:max-w-47.5 lg:pl-3",
                  )}
                >
                  {drawn ? (
                    <div
                      aria-hidden
                      className="relative rounded-sm shadow-[inset_0_0_14px_rgba(0,0,0,.14)] transition-colors duration-300"
                      style={{
                        backgroundColor: color.hex,
                        width: `calc(var(--k) * ${size.width})`,
                        height: `calc(var(--k) * ${size.height})`,
                      }}
                    >
                      <i className="absolute inset-x-0 bottom-[11%] h-[7%] border-y-2 border-white/30" />
                    </div>
                  ) : null}
                  <p className={cn("font-semibold", drawn && "mt-3")}>
                    {size.label}
                  </p>
                  <p
                    className={cn(
                      "text-[14.5px] text-secondary",
                      drawn && "max-sm:text-[12.5px]",
                    )}
                  >
                    {size.measure}
                  </p>
                  <p className="font-semibold">
                    {!variant
                      ? "Not made"
                      : !hasEnough(variant, product.moq)
                        ? "Sold out"
                        : canSee
                          ? sumOf([{ variant, quantity: 1 }])
                          : null}
                  </p>
                </li>
              );
            })}
          </ul>
          <Link
            href={`/products/${product.slug}${buyable ? `?variant=${buyable.id}` : ""}`}
            className={cn(button, "mt-5.5")}
          >
            {(config.buttonLabel ?? "Choose {colour} towels").replaceAll(
              "{colour}",
              color.name,
            )}
          </Link>
        </div>
        {photo ? (
          <figure className="max-lg:hidden">
            <Image
              src={photo.src}
              alt={photo.alt ?? ""}
              width={1200}
              height={800}
              sizes="35vw"
              className="aspect-8/5 h-auto w-full rounded-[3px] object-cover"
            />
            {photo.caption ? (
              <figcaption className="mt-2.5 text-[14.5px] text-secondary">
                {photo.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>
    </section>
  );
}
