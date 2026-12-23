"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { BeddingSetsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { normOption } from "@/features/Products/lib/variant-options";
import { hasEnough, isColor, type BedProduct } from "./bed-product";
import { sizeKey, useBedSize } from "./bed-size";
import { bedVars, h2, h3, textLink } from "./styles";
import { ColorDots, useBedPrices } from "./ui";

export type SetWithProduct = BeddingSetsSectionV1["sets"][number] & {
  item: BedProduct;
};

function StandingSet({ set }: { set: SetWithProduct }) {
  const size = useBedSize();
  const { canSee, sumOf } = useBedPrices();
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const { item } = set;
  const name = set.name ?? item.name;

  const made = item.variants.filter(
    (v) => sizeKey(v.size) === sizeKey(size.name),
  );
  const inColor = (color: string) =>
    made.find((v) => isColor(v, color)) ?? null;
  const dots = set.colors.map((c) => ({
    ...c,
    hex: c.hex ?? item.swatches[normOption(c.name)] ?? "#D9D9D9",
    soldOut: !hasEnough(inColor(c.name), item.moq),
  }));
  const color =
    dots.find((d) => d.name === pickedColor) ??
    dots.find((d) => !d.soldOut) ??
    dots[0];
  const variant = inColor(color.name);

  return (
    <li className="flex shrink-0 basis-62.5 snap-start flex-col even:[&_a]:from-[#E8E0D9] even:[&_a]:to-[#DDD3CB] lg:min-w-0 lg:flex-1 lg:basis-0">
      <Link
        href={`/products/${item.slug}${variant ? `?variant=${variant.id}` : ""}`}
        aria-label={`${name} in ${color.name}`}
        className="flex h-80 items-end bg-linear-to-b from-[#EFE9E4] to-[#E6DED7] lg:h-[clamp(280px,26.5vw,420px)]"
      >
        <Image
          src={color.src}
          alt={`${name} in ${color.name}, folded and stacked`}
          width={760}
          height={900}
          sizes="(min-width: 1024px) 19vw, 235px"
          className="h-auto w-[94%] drop-shadow-[8px_8px_10px_rgba(13,46,33,.22)]"
        />
      </Link>
      <div className="flex-1 bg-background px-4 pt-3.5 pb-10 lg:pr-5 lg:pl-[clamp(16px,1.95vw,28px)] lg:pt-5.5 lg:pb-[clamp(48px,4.6vw,74px)]">
        <h3 className={h3}>{name}</h3>
        <p className="mt-0.5 font-semibold lg:mt-1.5">
          {!variant
            ? `Not made in ${size.name}`
            : !hasEnough(variant, item.moq)
              ? `Sold out in ${size.name}`
              : canSee
                ? sumOf([{ variant, quantity: 1 }])
                : null}
        </p>
        {dots.length > 1 ? (
          <ColorDots
            label={`${name} colour`}
            className="mt-1 -ml-1.5"
            dots={dots}
            picked={color.name}
            onPick={setPickedColor}
          />
        ) : null}
      </div>
    </li>
  );
}

export function BeddingSetsSection({
  config,
  sets,
  count,
}: {
  config: BeddingSetsSectionV1;
  sets: SetWithProduct[];
  /** How many the linked collection holds. */
  count: number | null;
}) {
  const { link } = config;

  return (
    <section
      style={bedVars}
      className="bg-(--sand) pt-[clamp(52px,4.6vw,74px)] leading-[1.6] text-foreground"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 px-(--pad) pb-[clamp(26px,2.8vw,44px)]">
        <h2 className={h2}>{config.title}</h2>
        {link ? (
          <Link href={link.href} className={textLink}>
            {link.label}
            {count ? ` ${count}` : null}
          </Link>
        ) : null}
      </div>
      <ul className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:snap-none lg:overflow-visible">
        {sets.map((set) => (
          <StandingSet key={set.item.slug} set={set} />
        ))}
      </ul>
    </section>
  );
}
