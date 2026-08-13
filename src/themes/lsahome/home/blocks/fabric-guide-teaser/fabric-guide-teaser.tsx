import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import type { FabricGuideTeaserSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import { Button } from "@/shared/ui/button";

export function FabricGuideTeaserSection({
  config,
}: {
  config: FabricGuideTeaserSectionV1;
}) {
  if (config.enabled === false) return null;

  const imageRight = config.layout?.imagePosition === "right";
  const backgroundClass =
    config.layout?.backgroundClassName ?? "bg-primary text-primary-foreground";
  // The default background is a solid primary fill, so the CTA needs the
  // inverted variant there to stay visible; a custom backgroundClassName
  // is assumed to be a light/photo surface where the solid fill works.
  const ctaVariant = config.layout?.backgroundClassName
    ? "lsahome"
    : "lsahomeInverted";

  return (
    <section className={`w-full ${backgroundClass}`}>
      <div className="mx-auto w-[95%] max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10 py-14 md:py-20">
          <div className={imageRight ? "md:order-2" : "md:order-1"}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <Image
                src={config.image.src}
                alt={config.image.alt ?? "Fabric guide"}
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className={imageRight ? "md:order-1" : "md:order-2"}>
            {config.content.eyebrow ? (
              <p className="text-xs font-semibold tracking-widest uppercase mb-3 opacity-80">
                {config.content.eyebrow}
              </p>
            ) : null}

            <h2 className="font-heading text-3xl md:text-4xl font-semibold">
              {config.content.title}
            </h2>

            {config.content.paragraph ? (
              <p className="mt-4 text-sm md:text-base opacity-90">
                {config.content.paragraph}
              </p>
            ) : null}

            {config.content.checklist?.length ? (
              <ul className="mt-6 space-y-3">
                {config.content.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span className="text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {config.content.cta ? (
              <div className="mt-8">
                <Link href={config.content.cta.href}>
                  <Button variant={ctaVariant}>{config.content.cta.label}</Button>
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
