"use client";

import { useId } from "react";
import Image from "next/image";
import type { WooAttribute } from "@/features/Products/types/products";
import {
  normOption,
  optionLabel,
} from "@/features/Products/lib/variant-options";
import { findSwatchHex } from "@/shared/constants/product-colors";
import { sortSizes } from "../lib/sizes";

/** The name of an option, what is picked, and room for a link on the right. */
function Heading({
  id,
  label,
  value,
  aside,
  unset,
}: {
  id: string;
  label: string;
  value: string | null;
  aside?: React.ReactNode;
  unset?: boolean;
}) {
  return (
    <div className="flex min-h-7 items-baseline justify-between gap-4 text-[16px] lg:text-[17px]">
      <p id={id}>
        <span className="font-medium">{label}</span>{" "}
        {value ? (
          <span className="text-muted-foreground">{value}</span>
        ) : unset ? (
          <span className="text-destructive">
            Choose a {label.toLowerCase()}
          </span>
        ) : null}
      </p>
      {aside}
    </div>
  );
}

const ring =
  "aria-checked:ring-[1.5px] aria-checked:ring-foreground aria-checked:ring-offset-2 aria-checked:ring-offset-background";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground";

/** Left and right move between the values, as in any set of radio buttons. */
export const onArrows = (e: React.KeyboardEvent<HTMLDivElement>) => {
  const step =
    e.key === "ArrowRight" || e.key === "ArrowDown"
      ? 1
      : e.key === "ArrowLeft" || e.key === "ArrowUp"
        ? -1
        : 0;
  if (!step) return;
  e.preventDefault();
  const all = [
    ...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]"),
  ];
  const now = all.indexOf(document.activeElement as HTMLButtonElement);
  const next = all[(now + step + all.length) % all.length];
  next?.focus();
  next?.click();
};

/** Colours as photos of the product in each, or as swatches without photos. */
export function ColourPicker({
  option,
  value,
  onPick,
  photoOf,
  soldOut,
  small,
  aside,
}: {
  option: WooAttribute;
  value: string | null;
  onPick: (value: string) => void;
  photoOf: (value: string) => string | null;
  soldOut: (value: string) => boolean;
  /** The phone's size of photo on every screen. */
  small?: boolean;
  aside?: React.ReactNode;
}) {
  const id = useId();
  const photos = option.options.map((v) => photoOf(v));
  // Photos only when every colour has its own: the same picture twice, or
  // a gap, says less than a swatch.
  const byPhoto =
    photos.every(Boolean) && new Set(photos).size === option.options.length;

  return (
    <div>
      <Heading
        id={id}
        label={optionLabel(option.name)}
        value={value}
        aside={aside}
      />
      <div
        role="radiogroup"
        aria-labelledby={id}
        onKeyDown={onArrows}
        className="mt-2 flex flex-wrap gap-2.5 lg:mt-3"
      >
        {option.options.map((v, i) => {
          const on = normOption(v) === normOption(value);
          const out = soldOut(v);
          const hex = findSwatchHex(option.optionSwatches, v);
          const base = `relative cursor-pointer ${focus} ${ring}`;
          const common = {
            type: "button" as const,
            role: "radio",
            "aria-checked": on,
            "aria-label": out ? `${v}, sold out` : v,
            title: v,
            tabIndex: on || (!value && i === 0) ? 0 : -1,
            onClick: () => onPick(v),
          };
          if (byPhoto)
            return (
              <button
                key={v}
                {...common}
                className={`${base} h-[54px] w-11 overflow-hidden bg-secondary ${small ? "" : "lg:h-[90px] lg:w-[72px]"}`}
              >
                <Image
                  src={photos[i]!}
                  alt=""
                  fill
                  sizes="72px"
                  className={`object-cover object-[50%_20%] ${out ? "opacity-45" : ""}`}
                />
                {out ? <Strike /> : null}
              </button>
            );
          if (hex)
            return (
              <button
                key={v}
                {...common}
                className={`${base} size-11 overflow-hidden rounded-full border border-foreground/25`}
                style={{ backgroundColor: hex }}
              >
                {out ? <Strike /> : null}
              </button>
            );
          return <Word key={v} {...common} label={v} out={out} />;
        })}
      </div>
    </div>
  );
}

const Strike = () => (
  <span
    aria-hidden
    className="absolute top-1/2 left-1/2 h-px w-[150%] -translate-1/2 -rotate-[50deg] bg-foreground"
  />
);

function Word({
  label,
  out,
  ...props
}: { label: string; out: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`h-12 min-w-14 cursor-pointer rounded-[var(--radius)] border px-3.5 text-[16px] font-medium transition-colors aria-checked:border-foreground aria-checked:bg-foreground aria-checked:text-background lg:min-w-16 lg:text-[17px] ${focus} ${
        out
          ? "border-dashed border-foreground/35 text-muted-foreground line-through"
          : "border-foreground/30 hover:border-foreground"
      }`}
    >
      {label}
    </button>
  );
}

/** Sizes and any other option, as buttons with the value written out. */
export function WordPicker({
  option,
  value,
  onPick,
  soldOut,
  asked,
  aside,
}: {
  option: WooAttribute;
  value: string | null;
  onPick: (value: string) => void;
  soldOut: (value: string) => boolean;
  /** Say it still needs choosing, after a try without it. */
  asked?: boolean;
  /** Beside the name: the size guide. */
  aside?: React.ReactNode;
}) {
  const id = useId();
  const values = sortSizes(option.options);
  return (
    <div>
      <Heading
        id={id}
        label={optionLabel(option.name)}
        value={value}
        unset={asked && !value}
        aside={aside}
      />
      <div
        role="radiogroup"
        aria-labelledby={id}
        aria-invalid={(asked && !value) || undefined}
        onKeyDown={onArrows}
        className="mt-2 flex flex-wrap gap-2 lg:mt-3"
      >
        {values.map((v, i) => {
          const on = normOption(v) === normOption(value);
          const out = soldOut(v);
          return (
            <Word
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={out ? `${v}, sold out` : v}
              tabIndex={on || (!value && i === 0) ? 0 : -1}
              onClick={() => onPick(v)}
              label={v}
              out={out}
            />
          );
        })}
      </div>
    </div>
  );
}
