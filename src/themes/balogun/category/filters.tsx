"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import {
  Check,
  PriceRange,
  Shade,
  toggled,
  type FilterChoices,
} from "../../adire/category/filter-fields";
import type { OptionFilter, Picked } from "../../adire/lib/category-filters";
import { photoCorners, textLink } from "../lib/styles";

/** More than this many boxes to tick wait behind "Show 4 more". */
const FIRST = 5;

/** One group of filters, which folds away under its name. */
function Fold({
  label,
  startsOpen,
  children,
}: {
  label: string;
  startsOpen: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(startsOpen);
  const Mark = open ? Minus : Plus;
  return (
    <section className="border-t border-border">
      <h3 className="text-[16px] font-bold">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
        >
          {label}
          <Mark className="size-4 shrink-0" strokeWidth={1.7} aria-hidden />
        </button>
      </h3>
      <div id={id} hidden={!open} className="pb-4">
        {children}
      </div>
    </section>
  );
}

function Values({
  option,
  picked,
  counted,
  onPick,
}: {
  option: OptionFilter;
  picked: string[];
  counted: boolean;
  onPick: (value: string) => void;
}) {
  const [all, setAll] = useState(false);
  const { colour } = option;
  // The colours most products come in go first, the sizes from small to large.
  const values = colour
    ? [...option.values].sort((a, b) => b.count - a.count)
    : option.values;

  if (!colour && values.every((v) => v.label.length <= 6))
    return (
      <div className="grid grid-cols-4 gap-2 pt-0.5 lg:grid-cols-3">
        {values.map((v) => (
          <button
            key={v.value}
            type="button"
            aria-pressed={picked.includes(v.value)}
            aria-label={`${option.label} ${v.label}`}
            onClick={() => onPick(v.value)}
            className={`h-11 min-w-0 cursor-pointer truncate border border-foreground/35 px-1 text-[15px] font-semibold hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-pressed:border-(color:--brand-ink) aria-pressed:bg-primary aria-pressed:text-primary-foreground ${photoCorners}`}
          >
            {v.label}
          </button>
        ))}
      </div>
    );

  // A ticked value is never hidden, and one more is never worth a button.
  const shown =
    all || values.length <= FIRST + 1
      ? values
      : values.filter((v, i) => i < FIRST || picked.includes(v.value));

  return (
    <>
      {shown.map((v) => (
        <Check
          key={v.value}
          dense
          label={v.label}
          count={counted ? v.count : undefined}
          checked={picked.includes(v.value)}
          onChange={() => onPick(v.value)}
          shade={colour ? <Shade value={v} small /> : undefined}
        />
      ))}
      {shown.length < values.length ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={`${textLink} mt-1 min-h-9 cursor-pointer text-[15px] touch:min-h-11`}
        >
          Show {values.length - shown.length} more
        </button>
      ) : null}
    </>
  );
}

/**
 * Every filter the products have, one under the other: the first option
 * (usually the size), price, colour and stock open, the rest folded.
 */
export function Filters({
  choices,
  picked,
  counted,
  onChange,
}: {
  choices: FilterChoices;
  picked: Picked;
  /** Whether every product has arrived, so the numbers are right. */
  counted: boolean;
  onChange: (next: Picked) => void;
}) {
  const colours = choices.options.filter((o) => o.colour);
  const [first, ...others] = choices.options.filter((o) => !o.colour);

  const option = (o: OptionFilter, open: boolean) => (
    <Fold
      key={o.key}
      label={o.label}
      startsOpen={open || !!picked.options[o.key]?.length}
    >
      <Values
        option={o}
        counted={counted}
        picked={picked.options[o.key] ?? []}
        onPick={(value) =>
          onChange({
            ...picked,
            options: {
              ...picked.options,
              [o.key]: toggled(picked.options[o.key], value),
            },
          })
        }
      />
    </Fold>
  );

  return (
    <div className="text-[15px]">
      {first ? option(first, true) : null}
      {choices.price ? (
        <Fold label="Price" startsOpen>
          <div className="px-px text-(color:--brand-ink)">
            <PriceRange
              bounds={choices.price}
              min={picked.min}
              max={picked.max}
              onChange={(min, max) => onChange({ ...picked, min, max })}
            />
          </div>
        </Fold>
      ) : null}
      {colours.map((o) => option(o, true))}
      {choices.inStock != null || choices.onSale != null ? (
        <Fold label="Availability" startsOpen>
          {choices.inStock != null ? (
            <Check
              dense
              label="In stock"
              count={counted ? choices.inStock : undefined}
              checked={picked.inStock}
              onChange={() => onChange({ ...picked, inStock: !picked.inStock })}
            />
          ) : null}
          {choices.onSale != null ? (
            <Check
              dense
              label="On sale"
              count={counted ? choices.onSale : undefined}
              checked={picked.onSale}
              onChange={() => onChange({ ...picked, onSale: !picked.onSale })}
            />
          ) : null}
        </Fold>
      ) : null}
      {others.map((o) => option(o, false))}
    </div>
  );
}
