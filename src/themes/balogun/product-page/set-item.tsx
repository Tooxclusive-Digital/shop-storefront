"use client";

import Image from "next/image";
import Link from "next/link";
import type { BundleComponentDetail } from "@/features/Products/types/products";
import {
  sharedOptionKey,
  useBundleItem,
  type ComponentResolution,
} from "@/features/Products/hooks/use-bundle";
import { normOption, optionOf } from "@/features/Products/lib/variant-options";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { wholeAmounts } from "../../adire/product/product-price";
import { photoCorners } from "../lib/styles";
import { Option } from "../product/options";

/** One thing in the set: its photo, its price, and its own choices. */
export function SetItem({
  id,
  component,
  unitLabel,
  sharedKeys,
  sharedPicks,
  onChange,
  asked,
}: {
  id: string;
  component: BundleComponentDetail;
  /** "1 of 2" where the set has more than one of it. */
  unitLabel?: string;
  sharedKeys: string[];
  sharedPicks: Record<string, string>;
  onChange: (resolution: ComponentResolution) => void;
  /** After a try to add the set with something still to choose. */
  asked: boolean;
}) {
  const lineMoney = useDisplayLineMoney();
  const {
    sharedAttrs,
    pickers,
    picks,
    missing,
    unavailable,
    outOfStock,
    resolution,
    fromPrice,
    optionState,
    select,
  } = useBundleItem({ component, sharedKeys, sharedPicks, onChange });

  const chosen = [
    ...sharedAttrs.map((a) => sharedPicks[sharedOptionKey(a.name)]),
    ...pickers.map((a) => picks[a.name]),
  ].filter(Boolean);
  const each = resolution.unitPrice ?? fromPrice;

  return (
    <li
      id={id}
      className={`grid scroll-mt-28 gap-4 border-t border-border py-4 first:border-0 first:pt-0 last:pb-0 ${
        pickers.length
          ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-8"
          : ""
      }`}
    >
      <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5 self-start lg:grid-cols-[84px_minmax(0,1fr)]">
        <span
          className={`relative block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
        >
          <Image
            src={resolution.image || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes="84px"
            className="object-cover object-[50%_20%]"
          />
        </span>
        <div className="min-w-0">
          <Link
            href={`/products/${component.slug}`}
            className="text-[16px] leading-[1.3] font-semibold underline-offset-[3px] hover:underline"
          >
            {component.name}
          </Link>
          {unitLabel ? (
            <p className="text-muted-foreground">{unitLabel}</p>
          ) : null}
          {each != null ? (
            <p className="mt-1 text-[17px] leading-[1.25] font-bold">
              {resolution.unitPrice == null ? "From " : ""}
              {wholeAmounts(lineMoney(each, component.quantity))}
            </p>
          ) : null}
          <p
            className={
              unavailable || outOfStock
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }
          >
            {unavailable
              ? "Not made in that combination"
              : outOfStock
                ? `Sold out${chosen.length ? ` in ${chosen.join(", ")}` : ""}`
                : missing.length
                  ? null
                  : chosen.join(", ")}
          </p>
        </div>
      </div>

      {pickers.length ? (
        <div className="flex flex-col gap-3.5">
          {pickers.map((option) => (
            <Option
              key={option.name}
              named
              option={option}
              buying={{
                picks,
                pick: select,
                asked,
                soldOut: (name, value) => optionState(name, value) !== "in",
                photoOf: (name, value) =>
                  component.variations.find(
                    (x) => optionOf(x, name) === normOption(value),
                  )?.image?.src ?? null,
              }}
            />
          ))}
        </div>
      ) : null}
    </li>
  );
}
