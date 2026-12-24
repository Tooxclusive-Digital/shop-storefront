"use client";

import { useState } from "react";
import Image from "next/image";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";
import { cn } from "@/lib/utils";
import { h3 } from "../../home/bed/styles";
import { band, heading, PhoneFold } from "./parts";
import { halves, type MattressWords } from "./words";

/** The mattress pulled apart, each layer numbered on the picture and
 *  explained beside it, under the zone it belongs to. */
export function MattressLayers({
  layout,
  layers,
  zones,
  dark,
}: {
  layout: NonNullable<MattressPageV1["layers"]>;
  layers: NonNullable<MattressWords["layers"]>;
  zones: MattressWords["zones"];
  dark: boolean;
}) {
  const steps = layers.steps ?? [];
  // Opens on what holds the sleeper up, where these mattresses differ.
  const [at, setAt] = useState(Math.min(4, steps.length - 1));

  // Each zone takes its share of the layers from the top; whatever the
  // settings leave over goes with the last.
  let next = 0;
  const named = zones?.steps ?? [];
  const groups = named.length
    ? named.map((zone, i) => {
        const from = next;
        next =
          i === named.length - 1
            ? steps.length
            : from + (layout.zones?.[i] ?? Math.ceil(steps.length / named.length));
        return { zone, from, to: next };
      })
    : [{ zone: null, from: 0, to: steps.length }];

  const dot = (on: boolean) =>
    cn(
      "grid size-8.5 place-items-center rounded-full bg-white text-[15px] font-bold text-foreground transition-colors",
      !dark && "ring-[1.5px] ring-foreground",
      on && (dark ? "bg-(--tape)" : "bg-foreground text-background"),
    );
  const quiet = dark ? "text-white/80" : "text-muted-foreground";
  const line = dark ? "border-white/22" : "border-border";

  return (
    <section
      id="layers"
      className={cn(
        band,
        "grid items-center gap-[clamp(28px,6vw,96px)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]",
        dark ? "bg-primary text-primary-foreground" : "bg-background",
      )}
    >
      <div>
        <h2 className={heading}>{layers.heading}</h2>
        {layers.body[0] ? (
          <p className={cn("mt-4.5 max-w-140 max-md:hidden", quiet)}>
            {layers.body[0]}
          </p>
        ) : null}
        <div className="relative mt-[clamp(20px,2.6vw,40px)]">
          <Image
            src={layout.image.src}
            alt={layout.image.alt ?? ""}
            width={layout.image.width}
            height={layout.image.height}
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="h-auto w-full"
          />
          {steps.map((step, i) =>
            layout.dots[i] ? (
              <button
                key={step.label}
                type="button"
                tabIndex={-1}
                aria-label={`Layer ${i + 1}, ${halves(step.label).title}`}
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                className={cn(
                  // As tall as the gap between two layers allows.
                  "absolute grid h-[clamp(20px,3.4vw,44px)] w-11 -translate-1/2 cursor-pointer place-items-center",
                  i === at && "z-1",
                )}
                style={{
                  left: `${layout.dots[i].x}%`,
                  top: `${layout.dots[i].y}%`,
                }}
              >
                <span
                  className={cn(
                    dot(i === at),
                    "max-md:size-5.5 max-md:text-[12px] md:size-[clamp(24px,2.1vw,32px)]",
                  )}
                >
                  {i + 1}
                </span>
              </button>
            ) : null,
          )}
        </div>
      </div>

      <div className="space-y-6">
        {groups.map(({ zone, from, to }) => (
          <div key={zone?.label ?? "all"}>
            {zone ? (
              <>
                <h3 className={cn(h3, "max-md:hidden")}>{zone.label}</h3>
                <PhoneFold
                  title={<span className={h3}>{zone.label}</span>}
                  titleClassName="font-normal"
                >
                  <p className={cn("pb-3.5 text-[15px] md:mt-1.5", quiet)}>
                    {zone.description}
                  </p>
                </PhoneFold>
              </>
            ) : null}
            {steps.slice(from, to).map((step, k) => {
              const i = from + k;
              const on = i === at;
              const { title, text } = halves(step.label);
              return (
                <button
                  key={step.label}
                  type="button"
                  aria-expanded={on}
                  onClick={() => setAt(i)}
                  className={cn(
                    "grid min-h-14.75 w-full cursor-pointer grid-cols-[34px_minmax(0,1fr)] gap-4 border-t py-1.75 text-left",
                    line,
                    on ? "items-start" : "items-center",
                  )}
                >
                  <span className={dot(on)}>{i + 1}</span>
                  <span>
                    <b className="block text-[16.5px] leading-[1.35] font-semibold">
                      {title}
                    </b>
                    <span className={cn("block text-[15px] leading-normal", quiet)}>
                      {on ? step.description : text}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
