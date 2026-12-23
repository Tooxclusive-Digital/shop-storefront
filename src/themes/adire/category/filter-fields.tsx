"use client";

import { useState } from "react";
import Image from "next/image";
import { useDisplayPriceDisplay } from "@/features/display-currency/hooks/use-display-money";
import type {
  FilterValue,
  OptionFilter,
  Picked,
} from "../lib/category-filters";
import { textLink } from "../lib/styles";
import { wholeAmounts } from "../product/product-price";

/** More values than this wait behind "Show all". */
const FIRST_VALUES = 18;

export type FilterChoices = {
  options: OptionFilter[];
  price: { min: number; max: number; step: number } | null;
  /** How many are in stock, when some are not. */
  inStock: number | null;
  onSale: number | null;
};

type FieldsProps = {
  choices: FilterChoices;
  picked: Picked;
  onChange: (next: Picked) => void;
};

export const toggled = (list: string[] = [], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/**
 * Every filter the category has. Laid side by side in the band across a
 * laptop's page, one under the other in the phone's sheet.
 */
export function FilterFields({
  choices,
  picked,
  onChange,
  stacked = false,
}: FieldsProps & { stacked?: boolean }) {
  const pick = (key: string, value: string) =>
    onChange({
      ...picked,
      options: {
        ...picked.options,
        [key]: toggled(picked.options[key], value),
      },
    });

  const field = (option: OptionFilter) => (
    <Field
      key={option.key}
      label={option.label}
      className={
        option.colour && option.values.length > 6
          ? "lg:flex-[3_1_440px]"
          : "lg:flex-[1_1_230px]"
      }
    >
      <Values
        option={option}
        picked={picked.options[option.key] ?? []}
        onPick={(value) => pick(option.key, value)}
      />
    </Field>
  );

  const price = choices.price ? (
    <Field key="price" label="Price" className="lg:flex-[1_1_200px]">
      <PriceRange
        bounds={choices.price}
        min={picked.min}
        max={picked.max}
        onChange={(min, max) => onChange({ ...picked, min, max })}
      />
    </Field>
  ) : null;

  const availability =
    choices.inStock != null || choices.onSale != null ? (
      <Field
        key="availability"
        label="Availability"
        className="lg:flex-[0.6_1_140px]"
      >
        {choices.inStock != null ? (
          <Check
            label="In stock"
            count={choices.inStock}
            checked={picked.inStock}
            onChange={() => onChange({ ...picked, inStock: !picked.inStock })}
          />
        ) : null}
        {choices.onSale != null ? (
          <Check
            label="On sale"
            count={choices.onSale}
            checked={picked.onSale}
            onChange={() => onChange({ ...picked, onSale: !picked.onSale })}
          />
        ) : null}
      </Field>
    ) : null;

  // Down a phone the colours go last: they are the longest list.
  return stacked ? (
    <>
      {choices.options.filter((o) => !o.colour).map(field)}
      {availability}
      {price}
      {choices.options.filter((o) => o.colour).map(field)}
    </>
  ) : (
    <>
      {choices.options.map(field)}
      {price}
      {availability}
    </>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset
      className={`min-w-0 max-lg:border-b max-lg:border-border max-lg:py-[18px] max-lg:last:border-0 ${className}`}
    >
      <legend className="float-left mb-3 w-full text-[17px] font-medium">
        {label}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

export function Values({
  option,
  picked,
  onPick,
}: {
  option: OptionFilter;
  picked: string[];
  onPick: (value: string) => void;
}) {
  const [all, setAll] = useState(false);
  const { colour, values } = option;
  // A picked value is never hidden.
  const shown = all
    ? values
    : values.filter((v, i) => i < FIRST_VALUES || picked.includes(v.value));
  const short = !colour && values.every((v) => v.label.length <= 7);

  return (
    <>
      {short ? (
        <div className="grid grid-cols-4 gap-2">
          {shown.map((v) => (
            <button
              key={v.value}
              type="button"
              aria-pressed={picked.includes(v.value)}
              aria-label={`${option.label} ${v.label}`}
              onClick={() => onPick(v.value)}
              className="h-12 min-w-0 cursor-pointer truncate rounded-[var(--radius)] border border-foreground/30 px-1 text-[16px] hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {v.label}
            </button>
          ))}
        </div>
      ) : (
        <div
          className={`grid gap-x-3 ${
            colour
              ? `grid-cols-2 ${shown.length > 6 ? "xl:grid-cols-3" : "lg:grid-cols-1"}`
              : ""
          }`}
        >
          {shown.map((v) => (
            <Check
              key={v.value}
              label={v.label}
              count={colour ? undefined : v.count}
              checked={picked.includes(v.value)}
              onChange={() => onPick(v.value)}
              shade={colour ? <Shade value={v} /> : undefined}
            />
          ))}
        </div>
      )}
      {shown.length < values.length ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={`${textLink} mt-1 h-11 cursor-pointer text-[16px]`}
        >
          Show all {values.length}
        </button>
      ) : null}
    </>
  );
}

/** The colour itself, or for a print a small piece of the product's photo. */
export function Shade({
  value,
  small,
}: {
  value: FilterValue;
  small?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={`relative shrink-0 overflow-hidden rounded-full bg-secondary ring-1 ring-foreground/25 ${
        small ? "size-[18px]" : "size-[22px]"
      }`}
      style={value.hex ? { backgroundColor: value.hex } : undefined}
    >
      {!value.hex && value.photo ? (
        <Image
          src={value.photo}
          alt=""
          fill
          sizes="100px"
          className="origin-[50%_62%] scale-[4.5] object-cover"
        />
      ) : null}
    </span>
  );
}

export function Check({
  label,
  count,
  checked,
  onChange,
  shade,
  dense,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
  shade?: React.ReactNode;
  /** Closer together, for a long column beside the products. */
  dense?: boolean;
}) {
  return (
    <label
      className={`flex min-w-0 cursor-pointer items-center gap-2.5 max-lg:min-h-11 ${
        dense
          ? "min-h-[34px] text-[15px] touch:min-h-11"
          : "min-h-10 text-[16px]"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-[18px] shrink-0 cursor-pointer accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      />
      {shade}
      <span className={`min-w-0 flex-1 ${checked ? "font-medium" : ""}`}>
        {label}
      </span>
      {count != null ? (
        <span className="text-muted-foreground">
          {count}
          <span className="sr-only"> products</span>
        </span>
      ) : null}
    </label>
  );
}

// Only the handles take the pointer, so one slider doesn't cover the other.
const slider = [
  "pointer-events-none absolute inset-x-0 top-0 h-6 w-full appearance-none bg-transparent focus-visible:outline-none",
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-current [&::-webkit-slider-thumb]:bg-background",
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-current [&::-moz-range-thumb]:bg-background",
  "focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-foreground",
  "focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-foreground",
].join(" ");

/** Two handles on one line. The products change when a handle is let go. */
export function PriceRange({
  bounds,
  min,
  max,
  onChange,
}: {
  bounds: { min: number; max: number; step: number };
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}) {
  const format = useDisplayPriceDisplay();
  const inside = (n: number) => Math.min(bounds.max, Math.max(bounds.min, n));
  const [low, setLow] = useState(inside(min ?? bounds.min));
  const [high, setHigh] = useState(inside(max ?? bounds.max));

  // The handles follow when the prices change elsewhere, as when a chip is
  // taken off or more products arrive.
  const now = [min, max, bounds.min, bounds.max].join();
  const [seen, setSeen] = useState(now);
  if (seen !== now) {
    setSeen(now);
    setLow(inside(min ?? bounds.min));
    setHigh(inside(max ?? bounds.max));
  }

  const money = (n: number) => wholeAmounts(format(String(n)) ?? String(n));
  const done = () => {
    const next = [
      low <= bounds.min ? null : low,
      high >= bounds.max ? null : high,
    ] as const;
    if (next[0] !== min || next[1] !== max) onChange(...next);
  };
  const at = (n: number) =>
    ((n - bounds.min) / (bounds.max - bounds.min)) * 100;
  const shared = {
    min: bounds.min,
    max: bounds.max,
    step: bounds.step,
    onPointerUp: done,
    onTouchEnd: done,
    onKeyUp: done,
    onBlur: done,
  } as const;

  return (
    <div>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-[11px] h-0.5 bg-foreground/20" />
        <div
          className="absolute top-[11px] h-0.5 bg-current"
          style={{ left: `${at(low)}%`, right: `${100 - at(high)}%` }}
        />
        <input
          {...shared}
          type="range"
          aria-label="Lowest price"
          aria-valuetext={money(low)}
          value={low}
          onChange={(e) =>
            setLow(Math.min(Number(e.target.value), high - bounds.step))
          }
          // At the far end the two handles meet: keep this one on top.
          className={`${slider} ${at(low) > 50 ? "z-10" : ""}`}
        />
        <input
          {...shared}
          type="range"
          aria-label="Highest price"
          aria-valuetext={money(high)}
          value={high}
          onChange={(e) =>
            setHigh(Math.max(Number(e.target.value), low + bounds.step))
          }
          className={slider}
        />
      </div>
      <div className="mt-2 flex justify-between text-[16px] text-foreground">
        <span>{money(low)}</span>
        <span>{money(high)}</span>
      </div>
    </div>
  );
}
