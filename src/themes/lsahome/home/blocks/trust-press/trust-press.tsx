"use client";

import { useState } from "react";
import { Star, BadgeCheck } from "lucide-react";
import type { TrustPressSectionV1 } from "@/config/types/pages/Home/home-sections.types";

export function TrustPressSection({
  config,
}: {
  config: TrustPressSectionV1;
}) {
  const [tab, setTab] = useState<"reviews" | "press">("reviews");

  if (config.enabled === false) return null;

  const columns = config.layout?.columns ?? 3;
  const gridColsClass =
    columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3";

  return (
    <section className="w-full bg-background py-14 md:py-20">
      <div className="mx-auto w-[95%] max-w-7xl">
        <div className="mb-8 mx-auto max-w-2xl text-center">
          {config.eyebrow ? (
            <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-2">
              {config.eyebrow}
            </p>
          ) : null}
          {config.title ? (
            <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground">
              {config.title}
            </h2>
          ) : null}
          {config.subtitle ? (
            <p className="mt-3 text-sm md:text-base text-muted-foreground">
              {config.subtitle}
            </p>
          ) : null}
        </div>

        {config.press ? (
          <div className="mb-8 flex justify-center gap-2">
            {(["reviews", "press"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${
                  tab === t
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        ) : null}

        {tab === "reviews" || !config.press ? (
          <div className={`grid gap-6 ${gridColsClass}`}>
            {config.reviews.map((review) => (
              <figure
                key={review.id}
                className="rounded-2xl border bg-muted p-6 flex flex-col justify-between"
              >
                <div className="mb-4 flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>

                <blockquote className="text-sm leading-relaxed text-foreground">
                  “{review.quote}”
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {review.name[0]}
                  </span>
                  <span className="text-sm">
                    <span className="font-semibold text-foreground">
                      {review.name}
                    </span>
                    {review.date ? (
                      <span className="text-muted-foreground">
                        {" "}
                        · {review.date}
                      </span>
                    ) : null}
                    {review.verified ? (
                      <BadgeCheck className="ml-1 inline h-3.5 w-3.5 text-primary" />
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="text-center">
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {config.press?.logos.map((logo) => (
                <span
                  key={logo.id}
                  className="font-heading text-lg font-semibold uppercase tracking-widest text-muted-foreground"
                >
                  {logo.label}
                </span>
              ))}
            </div>

            {config.press?.pullQuote ? (
              <blockquote className="mx-auto mt-8 max-w-2xl text-lg italic text-foreground">
                “{config.press.pullQuote}”
                {config.press.pullQuoteAttribution ? (
                  <footer className="mt-3 text-sm not-italic text-muted-foreground">
                    — {config.press.pullQuoteAttribution}
                  </footer>
                ) : null}
              </blockquote>
            ) : null}
          </div>
        )}

        {config.stat ? (
          <div className="mt-12 flex flex-col items-center gap-1 text-center">
            <p className="font-heading text-3xl font-semibold text-foreground">
              {config.stat.ratingValue}
            </p>
            <p className="text-sm text-muted-foreground">
              {config.stat.reviewCountLabel}
            </p>
            {config.stat.caption ? (
              <p className="text-xs text-muted-foreground">
                {config.stat.caption}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
