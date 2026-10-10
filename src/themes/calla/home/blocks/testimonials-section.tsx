"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TestimonialsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { SECTION, WRAP } from "./section-heading";

/**
 * Calla's reviews: one quote at a time, large in the heading face, with
 * buttons to move between them. Same testimonials data as every theme.
 */
export default function TestimonialsSection({
  config,
}: {
  config: TestimonialsSectionV1;
}) {
  const items = (config.items ?? []).filter((t) => t.quote?.trim());
  const [index, setIndex] = useState(0);
  if (config.enabled === false || !items.length) return null;

  const item = items[index % items.length];
  const step = (by: number) =>
    setIndex((i) => (i + by + items.length) % items.length);
  const who = [item.name, item.role].filter(Boolean).join(", ");

  return (
    <section
      className={`${SECTION} text-center`}
      aria-label={config.title || "Reviews"}
    >
      <div className={`${WRAP} py-6 md:py-10`}>
        <blockquote
          aria-live="polite"
          className="mx-auto max-w-5xl font-heading text-[32px] leading-[1.15] md:text-[52px]"
        >
          “{item.quote.trim()}”
        </blockquote>
        {who ? (
          <p className="mt-7 text-[15px] text-muted-foreground">{who}</p>
        ) : null}
        {items.length > 1 ? (
          <div className="mt-7 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous review"
              className="inline-flex size-11 items-center justify-center rounded-full border border-foreground hover:bg-foreground hover:text-background"
            >
              <ChevronLeft className="size-4.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next review"
              className="inline-flex size-11 items-center justify-center rounded-full border border-foreground hover:bg-foreground hover:text-background"
            >
              <ChevronRight className="size-4.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
