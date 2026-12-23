"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { BedSizeSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { BED_SIZES, inSize, pickBedSize, useBedSize } from "./bed-size";
import { bedVars, button, textLink } from "./styles";

const TAPE = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200];

/** Six beds drawn to scale, to pick from. */
function SizePicker() {
  const size = useBedSize();

  return (
    <div
      role="group"
      aria-label="Your bed size"
      className="flex items-end justify-between gap-0.5 [--u:0.234] xl:justify-start xl:gap-4.5 xl:[--u:0.3]"
    >
      {BED_SIZES.map((s) => {
        const on = s === size;
        return (
          <button
            key={s.name}
            type="button"
            aria-pressed={on}
            onClick={() => pickBedSize(s)}
            className="flex min-h-24 min-w-10 cursor-pointer flex-col items-center justify-end text-center leading-tight xl:min-h-28 xl:min-w-14.5"
          >
            <span
              className={cn(
                "mb-2.5 flex justify-center gap-0.75 rounded-md border-[1.5px] border-primary px-1 py-1.25 transition-colors",
                on ? "bg-primary" : "bg-white",
              )}
              style={{
                width: `calc(${s.width}px * var(--u))`,
                height: `calc(${s.length}px * var(--u))`,
              }}
            >
              {/* Pillows: one on a Twin, two on the rest. */}
              {(s.name === "Twin" ? [0] : [0, 1]).map((i) => (
                <i
                  key={i}
                  className="h-2 max-w-6.5 flex-1 rounded-[3px] border border-primary bg-white xl:h-2.75"
                />
              ))}
            </span>
            <b className="text-[clamp(12px,3.6vw,14px)] font-semibold whitespace-nowrap md:text-[13px] xl:text-[15px]">
              {s.name}
            </b>
            <small className="mt-0.5 text-xs whitespace-nowrap text-secondary xl:text-[13px]">
              {s.feet}
            </small>
          </button>
        );
      })}
    </div>
  );
}

/** The bed from above, resizing beside a tape, at --c to the centimetre. */
function MeasuredBed({ image }: { image: BedSizeSectionV1["image"] }) {
  const size = useBedSize();

  return (
    <div className="flex h-[calc(var(--c)*213+52px)] w-full items-center justify-end max-md:order-first md:h-[calc(var(--c)*213+60px)] md:w-[calc(var(--c)*213+60px)]">
      <div
        className="relative transition-[width,height] duration-800 ease-[cubic-bezier(.3,.9,.3,1)] motion-reduce:transition-none"
        style={{
          width: `calc(var(--c) * ${size.length})`,
          height: `calc(var(--c) * ${size.width})`,
        }}
      >
        <div
          aria-hidden
          className="absolute inset-y-0 -left-13 w-9 overflow-hidden rounded-[3px] bg-(--tape) shadow-[0_4px_10px_rgba(13,46,33,.28)]"
        >
          <span className="absolute inset-y-0 left-0 w-[7px] md:w-[9px] bg-[repeating-linear-gradient(180deg,var(--primary)_0_1px,transparent_1px_calc(var(--c)*5))]" />
          <span className="absolute inset-y-0 left-0 w-[11px] md:w-[15px] bg-[repeating-linear-gradient(180deg,var(--primary)_0_1.4px,transparent_1.4px_calc(var(--c)*10))]" />
          {TAPE.filter((cm) => cm < size.width - 7).map((cm) => (
            <span
              key={cm}
              className="absolute right-[3px] translate-y-[5px] text-xs leading-none font-bold md:text-[13px]"
              style={{ top: `calc(var(--c) * ${cm})` }}
            >
              {cm}
            </span>
          ))}
        </div>

        <div className="absolute inset-0 rounded-[26px] bg-[#F7F7F9] shadow-[0_34px_60px_-14px_rgba(13,46,33,.46),0_6px_14px_rgba(13,46,33,.18),inset_0_0_0_1px_#fff,inset_0_0_0_5px_#E3E6EE,inset_0_0_0_6px_#fff]">
          <div className="absolute inset-[11px] overflow-hidden rounded-[17px]">
            <Image
              src={image.src}
              alt={image.alt ?? ""}
              fill
              sizes="(min-width: 768px) 44vw, 90vw"
              className="object-cover object-[50%_63%]"
            />
          </div>
        </div>

        <p
          aria-live="polite"
          className="absolute top-full left-0 mt-3 font-semibold whitespace-nowrap"
        >
          {size.width} cm wide, {size.length} cm long
        </p>
      </div>
    </div>
  );
}

export function BedSizeSection({ config }: { config: BedSizeSectionV1 }) {
  const size = useBedSize();
  const { title, text, buttonLabel, link } = config;

  return (
    <section
      style={bedVars}
      className="grid items-center bg-(--sand) px-5 pt-6.5 pb-10 leading-[1.6] text-foreground [--c:min(0.359vw,1.75px)] md:grid-cols-[minmax(0,1fr)_auto] md:gap-[clamp(24px,3vw,56px)] md:px-(--pad) md:pt-[clamp(26px,2.5vw,40px)] md:pb-[clamp(34px,3.9vw,62px)] md:[--c:min(0.186vw,2.95px)]"
    >
      <div className="max-md:mt-9">
        <h2 className="font-heading text-[clamp(50px,7.2vw,110px)] leading-[0.92] font-semibold tracking-[-0.025em] whitespace-pre-line">
          {title}
        </h2>
        {text ? (
          <p className="mt-5 mb-6.5 max-w-110 text-[clamp(16px,1.25vw,18px)]">
            {text}
          </p>
        ) : null}
        <SizePicker />
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3.5">
          {buttonLabel ? (
            <a href="#your-bed" className={button}>
              {inSize(buttonLabel, size)}
            </a>
          ) : null}
          {link ? (
            <Link href={link.href} className={textLink}>
              {link.label}
            </Link>
          ) : null}
        </div>
      </div>
      <MeasuredBed image={config.image} />
    </section>
  );
}
