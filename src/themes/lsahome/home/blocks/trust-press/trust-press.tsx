"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";
import { TextReveal } from "@/shared/animations/text-reveal";
import type { TrustPressSectionV1 } from "@/config/types/pages/Home/home-sections.types";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= rating ? "fill-primary text-primary" : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export function TrustPressSection({
  config,
}: {
  config: TrustPressSectionV1;
}) {
  const [tab, setTab] = useState<"reviews" | "press">("reviews");

  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 3;
  const gridColsClass = columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  return (
    <section
      className="w-full py-14 md:py-20"
      style={{ backgroundColor: "oklch(0.966 0.004 56.4)" }}
    >
      <div className="mx-auto w-[95%] max-w-[88rem]">
        <div className="mx-auto mb-10 max-w-xl text-center md:mb-14">
          {config.eyebrow ? (
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
              {config.eyebrow}
            </p>
          ) : null}
          {config.title ? (
            <TextReveal
              as="h2"
              className="font-heading text-2xl font-semibold text-foreground md:text-5xl"
            >
              {config.title}
            </TextReveal>
          ) : null}
          {config.subtitle ? (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              {config.subtitle}
            </p>
          ) : null}
        </div>

        {config.press ? (
          <div className="mb-10 flex items-center justify-center md:mb-12">
            <div className="inline-flex rounded-full bg-muted/70 p-1">
              <button
                type="button"
                onClick={() => setTab("reviews")}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 md:text-sm ${
                  tab === "reviews"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Customer Reviews
              </button>
              <button
                type="button"
                onClick={() => setTab("press")}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-medium transition-all duration-300 md:text-sm ${
                  tab === "press"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Press &amp; Media
              </button>
            </div>
          </div>
        ) : null}

        {tab === "reviews" || !config.press ? (
          <RevealGroup
            className={`grid grid-cols-1 gap-4 md:gap-6 ${gridColsClass}`}
            stagger={0.1}
          >
            {config.reviews.map((review) => (
              <RevealItem
                key={review.id}
                className="rounded-lg bg-background p-5 transition-all duration-300 hover:shadow-md md:p-6"
              >
                <StarRating rating={review.rating} />
                <p className="mb-5 mt-4 text-sm leading-relaxed text-foreground md:text-base">
                  &ldquo;{review.quote}&rdquo;
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <span className="text-xs font-semibold text-foreground">
                      {review.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {review.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {review.date}
                      {review.verified ? " · Verified Purchase" : ""}
                    </p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          <div className="rounded-lg bg-background p-8 md:p-12">
            <div className="grid grid-cols-2 items-center justify-items-center gap-8 md:grid-cols-4 md:gap-12">
              {config.press.logos.map((logo) => (
                <div key={logo.id} className="text-center">
                  <p className="font-heading text-xl font-medium tracking-wide text-muted-foreground md:text-2xl">
                    {logo.label}
                  </p>
                  {logo.caption ? (
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {logo.caption}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>

            {config.press.pullQuote ? (
              <div className="mt-8 border-t border-muted pt-6 text-center md:mt-10 md:pt-8">
                <p className="mx-auto max-w-2xl text-sm italic text-muted-foreground md:text-base">
                  &ldquo;{config.press.pullQuote}&rdquo;
                </p>
                {config.press.pullQuoteAttribution ? (
                  <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
                    — {config.press.pullQuoteAttribution}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        )}

        {config.stat ? (
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8 md:mt-14">
            <div className="flex items-center gap-3">
              <span className="font-heading text-5xl font-medium text-foreground md:text-6xl">
                {config.stat.ratingValue}
              </span>
              <div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {config.stat.reviewCountLabel}
                </p>
              </div>
            </div>
            {config.stat.caption ? (
              <>
                <div className="hidden h-10 w-px bg-muted sm:block" />
                <p className="text-sm text-muted-foreground">
                  {config.stat.caption}
                </p>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
