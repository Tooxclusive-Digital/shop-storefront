"use client";

import Image from "next/image";
import Link from "next/link";
import type { BundleComponentDetail } from "@/features/Products/types/products";
import {
  sharedOptionKey,
  useBundleItem,
  type ComponentResolution,
} from "@/features/Products/hooks/use-bundle";
import { isColourOption } from "@/features/Products/hooks/use-bundle-option-selection";
import { normOption, optionOf } from "@/features/Products/lib/variant-options";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { wholeAmounts } from "../product/product-price";
import { ColourPicker, WordPicker } from "./option-picker";

/** One thing in the set: its photo, its price, and its own choices. */
export function BundleItem({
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
    <li id={id} className="scroll-mt-32 border-b border-border py-5">
      <div className="grid grid-cols-[76px_1fr] gap-4">
        <span className="relative block h-24 bg-secondary">
          {resolution.image ? (
            <Image
              src={resolution.image}
              alt=""
              fill
              sizes="76px"
              className="object-cover object-[50%_20%]"
            />
          ) : null}
        </span>
        <div className="flex min-w-0 justify-between gap-4">
          <div className="min-w-0">
            <Link
              href={`/products/${component.slug}`}
              className="leading-[1.3] font-medium underline-offset-4 hover:underline"
            >
              {component.name}
            </Link>
            {unitLabel ? (
              <p className="text-muted-foreground">{unitLabel}</p>
            ) : null}
            <p
              className={
                unavailable || outOfStock
                  ? "text-destructive"
                  : "text-muted-foreground"
              }
            >
              {unavailable
                ? "Not made in that combination"
                : outOfStock
                  ? `Sold out in ${chosen.join(", ")}`
                  : missing.length
                    ? null
                    : chosen.join(", ")}
            </p>
          </div>
          {each != null ? (
            <p className="shrink-0 leading-[1.3]">
              {resolution.unitPrice == null ? "From " : ""}
              {wholeAmounts(lineMoney(each, component.quantity))}
            </p>
          ) : null}
        </div>
      </div>

      {pickers.length ? (
        <div className="mt-4 flex flex-col gap-4">
          {pickers.map((o) =>
            isColourOption(o.name) ? (
              <ColourPicker
                key={o.name}
                option={o}
                value={picks[o.name] ?? null}
                onPick={(v) => select(o.name, v)}
                photoOf={(v) =>
                  component.variations.find(
                    (x) => optionOf(x, o.name) === normOption(v),
                  )?.image?.src ?? null
                }
                soldOut={(v) => optionState(o.name, v) !== "in"}
                small
              />
            ) : (
              <WordPicker
                key={o.name}
                option={o}
                value={picks[o.name] ?? null}
                onPick={(v) => select(o.name, v)}
                soldOut={(v) => optionState(o.name, v) !== "in"}
                asked={asked}
              />
            ),
          )}
        </div>
      ) : null}
    </li>
  );
}
