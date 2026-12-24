"use client";

import { useState } from "react";
import type { Product } from "@/features/Products/types/products";
import type {
  MattressFirmness,
  MattressPageV1,
} from "@/config/types/pages/Product/mattress-page.types";
import { getMetaValue } from "@/features/Products/config/product-sections";
import { cn } from "@/lib/utils";
import { Feel } from "../../home/bed/feel";
import { textLink } from "../../home/bed/styles";
import { curly, linesOf } from "../facts/lines";
import { pointsOf } from "../ProductDetails/product-tabs";
import { Answer, band, smallHeading } from "./parts";
import { halves, type MattressWords } from "./words";

const SCALE: MattressFirmness[] = ["Soft", "Medium", "Medium firm", "Firm"];

const PARTS = [
  { key: "why_you_will_love_it", title: "Why you’ll love it" },
  { key: "how_it_feels_and_looks", title: "How it feels and looks" },
  { key: "details", title: "Details" },
] as const;

/** What the shop says of it, how firm it is, and why to buy one here. */
export function MattressAbout({
  product,
  page,
  reasons,
}: {
  product: Product;
  page: MattressPageV1;
  reasons: MattressWords["reasons"];
}) {
  const [more, setMore] = useState(false);
  const [shown, setShown] = useState(0);
  const lead = linesOf(product.description).join(" ");
  const parts = PARTS.map((p) => ({
    ...p,
    points: pointsOf(getMetaValue(product, p.key) ?? ""),
  })).filter((p) => p.points.length);
  const open = Math.min(shown, parts.length - 1);

  return (
    <section id="about" className={cn(band, "bg-background")}>
      <div className="grid items-start gap-[clamp(32px,6vw,96px)] md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div>
          <p
            className={cn(
              "font-heading text-[clamp(19px,1.6vw,24px)] leading-[1.35] font-medium text-pretty",
              !more && "max-md:line-clamp-5",
            )}
          >
            {lead}
          </p>
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore((m) => !m)}
            className={cn(textLink, "cursor-pointer md:hidden")}
          >
            {more ? "Show less" : "Read more"}
          </button>
        </div>
        <div className="text-center">
          <Feel
            sink={page.feel.sink}
            label={page.feel.text}
            className="mx-auto max-w-85"
          />
          <ol
            aria-label="How firm it is"
            className="relative mt-3.5 grid grid-cols-4 text-[13px] text-muted-foreground before:absolute before:inset-x-[12.5%] before:top-1.5 before:border-t-[1.5px] before:border-[#CFC6BE] before:content-['']"
          >
            {SCALE.map((s) => {
              const on = s === page.feel.firmness;
              return (
                <li
                  key={s}
                  aria-current={on || undefined}
                  className={cn(
                    "relative flex flex-col items-center gap-1.75 leading-[1.3]",
                    on && "font-bold text-foreground",
                  )}
                >
                  <i
                    className={cn(
                      "size-3.25 rounded-full border-[1.5px] border-[#B9AEA5] bg-background",
                      on &&
                        "border-foreground bg-foreground ring-4 ring-[#EAD8CB]",
                    )}
                  />
                  {s}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 font-semibold">{page.feel.text}</p>
        </div>
      </div>

      {parts.length ? (
        <>
          <div
            role="group"
            aria-label={`About the ${page.name}`}
            className="no-scrollbar mt-8 flex justify-between gap-3 overflow-x-auto border-b border-border md:hidden"
          >
            {parts.map((p, i) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={i === open}
                onClick={() => setShown(i)}
                className={cn(
                  "-mb-px min-h-12.5 cursor-pointer border-b-[2.5px] border-transparent text-[clamp(12.8px,3.55vw,15px)] font-semibold whitespace-nowrap text-muted-foreground",
                  i === open && "border-foreground text-foreground",
                )}
              >
                {p.title}
              </button>
            ))}
          </div>
          <div className="gap-[clamp(28px,4vw,64px)] md:mt-[clamp(32px,3.8vw,58px)] md:grid md:grid-cols-3">
            {parts.map((p, i) => (
              <div key={p.key} className={cn(i !== open && "max-md:hidden")}>
                <h2 className={cn(smallHeading, "pb-3.5 max-md:sr-only")}>{p.title}</h2>
                <ul>
                  {p.points.map((point) => (
                    <li
                      key={point}
                      className="border-border py-3.25 max-md:border-b md:border-t"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {reasons ? (
        <div className="mt-[clamp(28px,3vw,46px)]">
          <h2 className={smallHeading}>{curly(reasons.heading ?? "")}</h2>
          <div className="mt-3.5 grid items-start gap-x-[clamp(28px,4vw,64px)] md:grid-cols-2">
            {reasons.body.map((b) => {
              const { title, text } = halves(b);
              return (
                <Answer key={title} title={title}>
                  {curly(text)}
                </Answer>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
