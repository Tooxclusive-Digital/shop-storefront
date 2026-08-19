"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GuidesPageConfigV1 } from "@/config/types/pages/Guides/guides.types";
import { TextReveal } from "@/shared/animations/text-reveal";
import { RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";
import { ParallaxImage } from "@/shared/animations/parallax-image";

/** Templated guides live at /guides/<slug>; bespoke ones carry their own href. */
function guideHref(entry: GuidesPageConfigV1["entries"][number]) {
  return entry.href ?? `/guides/${entry.slug}`;
}

export function GuidesHubClient({ config }: { config: GuidesPageConfigV1 }) {
  const { hero, entries } = config;

  return (
    <div>
      {hero ? (
        <section className="relative w-full overflow-hidden bg-muted">
          {hero.image ? (
            <>
              <ParallaxImage className="absolute inset-0" strength={10}>
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt ?? hero.heading}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </ParallaxImage>
              <div
                className={`absolute inset-0 ${
                  hero.overlayClassName ??
                  "bg-gradient-to-b from-black/40 via-black/25 to-black/55"
                }`}
              />
            </>
          ) : null}

          <div className="relative mx-auto flex min-h-[280px] w-[95%] max-w-[88rem] items-center py-14 md:min-h-[360px] md:py-20">
            <RevealGroup className="max-w-2xl" trigger="mount" stagger={0.09}>
              {hero.eyebrow ? (
                <RevealItem>
                  <p
                    className={`mb-3 text-xs font-semibold uppercase tracking-widest ${
                      hero.image ? "text-white/80" : "text-primary"
                    }`}
                  >
                    {hero.eyebrow}
                  </p>
                </RevealItem>
              ) : null}
              <TextReveal
                as="h1"
                trigger="mount"
                className={`font-heading text-3xl font-semibold md:text-5xl ${
                  hero.image ? "text-white" : "text-foreground"
                }`}
              >
                {hero.heading}
              </TextReveal>
              {hero.description ? (
                <RevealItem>
                  <p
                    className={`mt-4 max-w-xl text-base leading-relaxed md:text-lg ${
                      hero.image ? "text-white/85" : "text-muted-foreground"
                    }`}
                  >
                    {hero.description}
                  </p>
                </RevealItem>
              ) : null}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-[95%] max-w-[88rem] py-14 md:py-20">
        <RevealGroup
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.08}
        >
          {entries.map((entry) => (
            <RevealItem key={entry.slug}>
              <Link
                href={guideHref(entry)}
                className="group flex h-full flex-col border border-border p-6 transition-colors hover:border-foreground/40 hover:bg-muted/40"
              >
                {entry.category ? (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {entry.category}
                  </span>
                ) : null}

                <h2 className="mt-2 font-heading text-xl font-semibold text-foreground md:text-2xl">
                  {entry.title}
                </h2>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {entry.summary}
                </p>

                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                  Read guide
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>
    </div>
  );
}
