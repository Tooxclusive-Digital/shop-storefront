"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import type { AboutSplitSectionV1 } from "@/config/types/pages/About/about-sections.types";
import { RevealFromSide } from "@/shared/animations/reveal-from-side";
import { ABOUT_FEATURE_ICONS } from "./feature-icons";

type Align = "left" | "center" | "right";

function getAlignClasses(align: Align) {
  // Controls text alignment only
  switch (align) {
    case "center":
      return { text: "text-center", items: "items-center" };
    case "right":
      return { text: "text-right", items: "items-end" };
    case "left":
    default:
      return { text: "text-left", items: "items-start" };
  }
}

/**
 * The "features" style: a tall photo with an optional caption over it,
 * and beside it a stack of features, each an icon above a line of text.
 * Icons come from the shared set (in the store's colour) or are the
 * merchant's own upload.
 */
function AboutSplitFeatures({ config }: { config: AboutSplitSectionV1 }) {
  const imageRight = config.layout?.imagePosition === "right";
  const bgClass = config.layout?.backgroundClassName ?? "bg-background";
  const overlayClass = config.overlay?.className ?? "bg-black/0";
  const { title, caption, cta } = config.content;
  const features = (config.content.features ?? []).filter((f) =>
    f.text?.trim(),
  );

  return (
    <section className={`mb-10 w-full ${bgClass}`}>
      <div className="mx-auto w-[95%]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-stretch">
          <div
            className={`relative ${imageRight ? "md:order-2" : "md:order-1"}`}
          >
            <div className="relative h-full min-h-[28rem] w-full overflow-hidden rounded-2xl md:min-h-[42rem]">
              <Image
                src={config.image.src}
                alt={config.image.alt ?? "Section image"}
                fill
                className="object-cover"
                sizes="100vw, (min-width: 768px) 50vw"
              />
              <div className={`absolute inset-0 ${overlayClass}`} />
              {caption ? (
                // A gentle scrim so the caption reads on any photo.
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 via-black/25 to-transparent p-6 pt-24 md:p-10 md:pt-32">
                  <p className="max-w-md font-heading text-3xl leading-tight text-white md:text-5xl">
                    {caption}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div
            className={`flex items-center ${imageRight ? "md:order-1" : "md:order-2"}`}
          >
            <div className="mx-auto flex w-full max-w-md flex-col items-center gap-12 py-6 text-center md:gap-16 md:py-10">
              {title ? (
                <h2 className="text-2xl font-bold text-foreground md:text-4xl">
                  {title}
                </h2>
              ) : null}

              {features.map((f, i) => {
                const Icon = f.icon ? ABOUT_FEATURE_ICONS[f.icon] : null;
                return (
                  <RevealFromSide key={i} direction="up" delay={0.08 * i}>
                    <div className="flex flex-col items-center gap-4">
                      {f.iconSrc ? (
                        <Image
                          src={f.iconSrc}
                          alt=""
                          width={56}
                          height={56}
                          className="h-14 w-14 object-contain"
                        />
                      ) : Icon ? (
                        <Icon
                          aria-hidden
                          strokeWidth={1.25}
                          className="h-12 w-12 text-primary"
                        />
                      ) : null}
                      <p className="text-xl text-foreground md:text-2xl">
                        {f.text}
                      </p>
                    </div>
                  </RevealFromSide>
                );
              })}

              {cta?.label ? (
                <Link href={cta.href}>
                  <Button size="lg">{cta.label}</Button>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AboutSplitSection({
  config,
}: {
  config: AboutSplitSectionV1;
}) {
  if (config.enabled === false) return null;
  if (config.layout?.variant === "features") {
    // Nothing to stand the features beside without a photo.
    if (!config.image?.src) return null;
    return <AboutSplitFeatures config={config} />;
  }

  const imagePosition = config.layout?.imagePosition ?? "right";
  const align: Align = (config.layout?.align as Align) ?? "left";

  const bgClass = config.layout?.backgroundClassName ?? "bg-background";
  const heightClass = config.layout?.heightClass ?? "";

  const overlayClass = config.overlay?.className ?? "bg-black/0";

  const { text, items } = getAlignClasses(align);

  const imageColOrder = imagePosition === "right" ? "md:order-2" : "md:order-1";
  const contentColOrder =
    imagePosition === "right" ? "md:order-1" : "md:order-2";

  return (
    <section className={`w-full ${bgClass} ${heightClass} mb-10`}>
      <div className="mx-auto w-[95%]">
        <div className="grid grid-cols-1 md:grid-cols-2 md:items-stretch gap-10">
          {/* Image column */}
          <div className={`relative ${imageColOrder}`}>
            {/* Taller than the text beside it: at the text's own height
                (about 456px on a laptop) the photo read as an afterthought. */}
            <div className="relative w-full h-full min-h-96 overflow-hidden rounded-2xl md:min-h-[35rem]">
              <Image
                src={config.image.src}
                alt={config.image.alt ?? "Section image"}
                fill
                className="object-cover"
                sizes="100vw, (min-width: 768px) 50vw"
              />
              <div className={`absolute inset-0 ${overlayClass}`} />
            </div>
          </div>

          {/* Content column */}

          <div className={`flex ${contentColOrder}`}>
            <div
              className={`w-full flex flex-col justify-center ${items} py-6 md:py-10`}
            >
              <RevealFromSide direction="up" delay={0.1}>
                <div className={`max-w-xl ${text}`}>
                  <h2 className="text-2xl md:text-4xl font-bold text-foreground">
                    {config.content.title}
                  </h2>

                  {config.content.subtitle ? (
                    <p className="mt-3 text-base md:text-lg text-muted-foreground">
                      {config.content.subtitle}
                    </p>
                  ) : null}

                  {config.content.paragraphs?.length ? (
                    <div className="mt-6 space-y-4">
                      {config.content.paragraphs.map((p, idx) => (
                        <p
                          key={idx}
                          className="text-base text-secondary-foreground"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  ) : null}

                  {!config.content.paragraphs?.length &&
                  config.content.bullets?.length ? (
                    <ul className="mt-6 space-y-3">
                      {config.content.bullets.map((b, idx) => (
                        <li
                          key={idx}
                          className="text-base text-secondary-foreground"
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {config.content.cta ? (
                    <div className="mt-8">
                      <Link href={config.content.cta.href}>
                        <Button size="lg">{config.content.cta.label}</Button>
                      </Link>
                    </div>
                  ) : null}
                </div>
              </RevealFromSide>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
